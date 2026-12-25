import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db/index";
import { fileAttachments, files } from "@/db/schema";
import { requireConsoleAuth } from "../../../../_auth";
import { revertFileToDraft } from "@/lib/file-store";
import { ownedFileResponse, redirectToSourceUrl } from "@/lib/file-response";
import { isAllowedFileUrl, parseOptionalSize, resolveMimeType } from "@/lib/file-url";
import { attachmentObjectKey, getStorage } from "@/lib/storage";

export const runtime = "nodejs";

type Props = { params: Promise<{ fileId: string; filename: string }> };

export async function GET(req: NextRequest, { params }: Props) {
    const authError = await requireConsoleAuth();
    if (authError) return authError;

    const { fileId, filename } = await params;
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

    const [attachment] = await db
        .select()
        .from(fileAttachments)
        .where(and(eq(fileAttachments.fileId, fileId), eq(fileAttachments.filename, filename)))
        .limit(1);
    if (!attachment) {
        return NextResponse.json({ error: "not_found" }, { status: 404 });
    }

    if (attachment.sourceUrl) {
        if (!isAllowedFileUrl(attachment.sourceUrl)) {
            return NextResponse.json({ error: "not_found" }, { status: 404 });
        }
        return redirectToSourceUrl(attachment.sourceUrl);
    }

    const data = await getStorage().read(attachmentObjectKey(fileId, filename));
    if (!data) {
        return NextResponse.json({ error: "not_found" }, { status: 404 });
    }

    return ownedFileResponse(
        data,
        attachment.mimeType,
        attachment.filename,
        req.nextUrl.searchParams.get("download") === "1",
    );
}

export async function PATCH(req: NextRequest, { params }: Props) {
    const authError = await requireConsoleAuth();
    if (authError) return authError;

    const { fileId, filename } = await params;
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

    const [attachment] = await db
        .select()
        .from(fileAttachments)
        .where(and(eq(fileAttachments.fileId, fileId), eq(fileAttachments.filename, filename)))
        .limit(1);
    if (!attachment) {
        return NextResponse.json({ error: "not_found" }, { status: 404 });
    }
    if (!attachment.sourceUrl) {
        return NextResponse.json({ error: "local_file" }, { status: 400 });
    }

    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const nextSourceUrl = typeof body.sourceUrl === "string" ? body.sourceUrl.trim() : attachment.sourceUrl;
    if (!isAllowedFileUrl(nextSourceUrl)) {
        return NextResponse.json({ error: "invalid_url" }, { status: 400 });
    }

    await db
        .update(fileAttachments)
        .set({
            sourceUrl: nextSourceUrl,
            mimeType: "mimeType" in body ? resolveMimeType(filename, body.mimeType) : attachment.mimeType,
            size: "size" in body ? parseOptionalSize(body.size) : attachment.size,
        })
        .where(eq(fileAttachments.id, attachment.id));
    await revertFileToDraft(db, fileId, Date.now());
    return NextResponse.json({ filename, fileId });
}

export async function DELETE(_req: NextRequest, { params }: Props) {
    const authError = await requireConsoleAuth();
    if (authError) return authError;

    const { fileId, filename } = await params;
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

    const [attachment] = await db
        .select()
        .from(fileAttachments)
        .where(and(eq(fileAttachments.fileId, fileId), eq(fileAttachments.filename, filename)))
        .limit(1);
    if (!attachment?.sourceUrl) {
        await getStorage().delete(attachmentObjectKey(fileId, filename)).catch(() => undefined);
    }
    await db
        .delete(fileAttachments)
        .where(and(eq(fileAttachments.fileId, fileId), eq(fileAttachments.filename, filename)));
    await revertFileToDraft(db, fileId, Date.now());
    return new NextResponse(null, { status: 204 });
}
