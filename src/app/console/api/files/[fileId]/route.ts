import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db/index";
import { fileAttachments, files } from "@/db/schema";
import { requireConsoleAuth } from "../../_auth";
import { assertValidKey, hasExtension, isNoteKey, parentPath, spaceKeyFor } from "@/lib/file-path";
import { detectMimeType } from "@/lib/file-limits";
import { isAllowedFileUrl, parseOptionalSize, resolveMimeType } from "@/lib/file-url";
import {
    FileConflictError,
    FileNotFoundError,
    assertUniqueKey,
    filesUnderPrefix,
    resolveOwnedChannel,
    revertFileToDraft,
} from "@/lib/file-store";
import { dropStoredFileIndex, reindexStoredFile } from "@/lib/file-index";
import { attachmentObjectKey, getStorage, mainFileObjectKey } from "@/lib/storage";

export const runtime = "nodejs";

type Props = { params: Promise<{ fileId: string }> };

export async function GET(_req: NextRequest, { params }: Props) {
    const authError = await requireConsoleAuth();
    if (authError) return authError;

    const { fileId } = await params;
    const user = await getCurrentUser();
    const file = await loadOwnedFile(fileId, user.id);
    if (!file) {
        return NextResponse.json({ error: "not_found" }, { status: 404 });
    }
    return NextResponse.json(file);
}

async function loadOwnedFile(fileId: string, userId: string) {
    const db = getDb();
    const [file] = await db
        .select()
        .from(files)
        .where(and(eq(files.id, fileId), eq(files.userId, userId)))
        .limit(1);
    return file ?? null;
}

export async function PATCH(req: NextRequest, { params }: Props) {
    const authError = await requireConsoleAuth();
    if (authError) return authError;

    const { fileId } = await params;
    const user = await getCurrentUser();
    const file = await loadOwnedFile(fileId, user.id);
    if (!file) {
        return NextResponse.json({ error: "not_found" }, { status: 404 });
    }

    const db = getDb();
    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const nextKey = typeof body.key === "string" ? body.key.trim() : file.key;
    const nextChannelId = "channelId" in body
        ? (typeof body.channelId === "string" && body.channelId ? body.channelId : null)
        : file.channelId;
    const nextBody = typeof body.body === "string" ? body.body : null;
    if (!file.sourceUrl && typeof body.sourceUrl === "string" && body.sourceUrl.trim()) {
        return NextResponse.json({ error: "local_file" }, { status: 400 });
    }
    const nextSourceUrl = file.sourceUrl
        ? (typeof body.sourceUrl === "string" ? body.sourceUrl.trim() : file.sourceUrl)
        : null;
    if (nextSourceUrl && !isAllowedFileUrl(nextSourceUrl)) {
        return NextResponse.json({ error: "invalid_url" }, { status: 400 });
    }

    try {
        assertValidKey(nextKey);
        if (isNoteKey(file.key) && !isNoteKey(nextKey)) {
            return NextResponse.json({ error: "invalid_file" }, { status: 400 });
        }
        if (!hasExtension(nextKey)) {
            return NextResponse.json({ error: "invalid_file" }, { status: 400 });
        }
        await resolveOwnedChannel(db, user.id, nextChannelId);
        await assertUniqueKey(db, user.id, nextChannelId, nextKey, file.id);
    } catch (err) {
        if (err instanceof FileNotFoundError) {
            return NextResponse.json({ error: "channel_not_found" }, { status: 404 });
        }
        if (err instanceof FileConflictError) {
            return NextResponse.json({ error: "key_conflict" }, { status: 409 });
        }
        return NextResponse.json({ error: "invalid_path" }, { status: 400 });
    }

    const now = Date.now();
    let size = file.size;
    let mimeType = detectMimeType(nextKey);
    if (nextSourceUrl) {
        size = "size" in body ? parseOptionalSize(body.size) : file.size;
        mimeType = "mimeType" in body ? resolveMimeType(nextKey, body.mimeType) : file.mimeType;
    } else if (nextBody !== null && isNoteKey(nextKey)) {
        const data = new TextEncoder().encode(nextBody);
        await getStorage().save(mainFileObjectKey(file.id), data);
        size = data.byteLength;
    }

    await db
        .update(files)
        .set({
            key: nextKey,
            parentPath: parentPath(nextKey),
            channelId: nextChannelId,
            spaceKey: spaceKeyFor(nextChannelId),
            mimeType,
            size,
            sourceUrl: nextSourceUrl,
            approvalStatus: "draft",
            updatedAt: now,
        })
        .where(eq(files.id, file.id));
    await dropStoredFileIndex(db, file);
    await revertFileToDraft(db, file.id, now);

    return NextResponse.json({ id: file.id, key: nextKey, channelId: nextChannelId });
}

export async function DELETE(req: NextRequest, { params }: Props) {
    const authError = await requireConsoleAuth();
    if (authError) return authError;

    const { fileId } = await params;
    const user = await getCurrentUser();
    const db = getDb();
    const folderPath = req.nextUrl.searchParams.get("folder");

    const targets = folderPath
        ? await filesUnderPrefix(db, user.id, req.nextUrl.searchParams.get("channelId"), folderPath)
        : [await loadOwnedFile(fileId, user.id)].filter((file): file is NonNullable<typeof file> => Boolean(file));

    if (targets.length === 0) {
        return NextResponse.json({ error: "not_found" }, { status: 404 });
    }

    const storage = getStorage();
    for (const file of targets) {
        const attachments = await db
            .select()
            .from(fileAttachments)
            .where(eq(fileAttachments.fileId, file.id));
        await Promise.all(attachments.map((item) => item.sourceUrl ? Promise.resolve() : storage.delete(attachmentObjectKey(file.id, item.filename)).catch(() => undefined)));
        if (!file.sourceUrl) {
            await storage.delete(mainFileObjectKey(file.id)).catch(() => undefined);
        }
        await db.delete(files).where(eq(files.id, file.id));
        await dropStoredFileIndex(db, file);
    }

    return new NextResponse(null, { status: 204 });
}
