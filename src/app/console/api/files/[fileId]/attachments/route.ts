import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db/index";
import { fileAttachments, files } from "@/db/schema";
import { requireConsoleAuth } from "../../../_auth";
import { MAX_ATTACHMENT_SIZE_BYTES, MAX_ATTACHMENTS_PER_FILE, detectMimeType } from "@/lib/file-limits";
import { FilePathError, assertValidSegment } from "@/lib/file-path";
import { revertFileToDraft } from "@/lib/file-store";
import { isAllowedFileUrl, parseOptionalSize, resolveMimeType } from "@/lib/file-url";
import { attachmentObjectKey, getStorage } from "@/lib/storage";

export const runtime = "nodejs";

type Props = { params: Promise<{ fileId: string }> };

function assertAttachmentFilename(name: string): string {
    const filename = name.trim();
    assertValidSegment(filename);
    if (!filename) {
        throw new FilePathError("invalid_path");
    }
    return filename;
}

export async function GET(_req: NextRequest, { params }: Props) {
    const authError = await requireConsoleAuth();
    if (authError) return authError;

    const { fileId } = await params;
    const user = await getCurrentUser();
    const db = getDb();
    const [file] = await db
        .select({ id: files.id })
        .from(files)
        .where(and(eq(files.id, fileId), eq(files.userId, user.id)))
        .limit(1);
    if (!file) {
        return NextResponse.json({ error: "not_found" }, { status: 404 });
    }
    const attachments = await db
        .select()
        .from(fileAttachments)
        .where(eq(fileAttachments.fileId, fileId));
    return NextResponse.json(attachments);
}

export async function POST(req: NextRequest, { params }: Props) {
    const authError = await requireConsoleAuth();
    if (authError) return authError;

    const { fileId } = await params;
    const user = await getCurrentUser();
    const db = getDb();
    const [file] = await db
        .select()
        .from(files)
        .where(and(eq(files.id, fileId), eq(files.userId, user.id)))
        .limit(1);
    if (!file) {
        return NextResponse.json({ error: "not_found" }, { status: 404 });
    }

    const contentType = req.headers.get("content-type") ?? "";
    if (contentType.includes("application/json")) {
        const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
        const sourceUrl = typeof body.sourceUrl === "string" ? body.sourceUrl.trim() : "";
        if (!isAllowedFileUrl(sourceUrl)) {
            return NextResponse.json({ error: "invalid_url" }, { status: 400 });
        }
        let filename: string;
        try {
            filename = assertAttachmentFilename(typeof body.filename === "string" ? body.filename : "");
        } catch {
            return NextResponse.json({ error: "invalid_file" }, { status: 400 });
        }
        const existing = await db
            .select()
            .from(fileAttachments)
            .where(eq(fileAttachments.fileId, fileId));
        if (existing.length >= MAX_ATTACHMENTS_PER_FILE) {
            return NextResponse.json({ error: "too_many_attachments" }, { status: 400 });
        }
        if (existing.some((item) => item.filename === filename)) {
            return NextResponse.json({ error: "filename_conflict" }, { status: 409 });
        }
        await db.insert(fileAttachments).values({
            fileId,
            filename,
            mimeType: resolveMimeType(filename, body.mimeType),
            size: parseOptionalSize(body.size),
            sourceUrl,
        });
        await revertFileToDraft(db, fileId, Date.now());
        return NextResponse.json({ filename, fileId }, { status: 201 });
    }

    const formData = await req.formData();
    const upload = formData.get("file");
    if (!upload || !(upload instanceof File)) {
        return NextResponse.json({ error: "invalid_file" }, { status: 400 });
    }
    if (upload.size > MAX_ATTACHMENT_SIZE_BYTES) {
        return NextResponse.json({ error: "file_too_large" }, { status: 413 });
    }

    let filename: string;
    try {
        filename = assertAttachmentFilename(upload.name);
    } catch {
        return NextResponse.json({ error: "invalid_file" }, { status: 400 });
    }
    const existing = await db
        .select()
        .from(fileAttachments)
        .where(eq(fileAttachments.fileId, fileId));
    if (existing.length >= MAX_ATTACHMENTS_PER_FILE) {
        return NextResponse.json({ error: "too_many_attachments" }, { status: 400 });
    }
    if (existing.some((item) => item.filename === filename)) {
        return NextResponse.json({ error: "filename_conflict" }, { status: 409 });
    }

    const data = new Uint8Array(await upload.arrayBuffer());
    await getStorage().save(attachmentObjectKey(fileId, filename), data);
    await db.insert(fileAttachments).values({
        fileId,
        filename,
        mimeType: detectMimeType(filename, upload.type),
        size: data.byteLength,
    });
    await revertFileToDraft(db, fileId, Date.now());

    return NextResponse.json({ filename, fileId }, { status: 201 });
}
