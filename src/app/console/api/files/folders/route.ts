import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db/index";
import { createId, fileAttachments, files } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireConsoleAuth } from "../../_auth";
import { FilePathError, assertValidKey, assertValidSegment, folderKeepKey, joinPath, normalizePath, parentPath, spaceKeyFor } from "@/lib/file-path";
import { FileConflictError, FileNotFoundError, assertUniqueKey, inspectFolder, resolveOwnedChannel } from "@/lib/file-store";
import { dropStoredFileIndex, reindexStoredFile } from "@/lib/file-index";
import { attachmentObjectKey, getStorage, mainFileObjectKey } from "@/lib/storage";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
    const authError = await requireConsoleAuth();
    if (authError) return authError;

    const user = await getCurrentUser();
    const db = getDb();
    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const channelId = typeof body.channelId === "string" && body.channelId ? body.channelId : null;
    const path = normalizePath(typeof body.path === "string" ? body.path : "");

    try {
        assertValidSegment(name);
        const folderPath = joinPath(path, name);
        const key = folderKeepKey(folderPath);
        assertValidKey(key);
        await resolveOwnedChannel(db, user.id, channelId);
        await assertUniqueKey(db, user.id, channelId, key);
    } catch (err) {
        if (err instanceof FileNotFoundError) {
            return NextResponse.json({ error: "channel_not_found" }, { status: 404 });
        }
        if (err instanceof FileConflictError) {
            return NextResponse.json({ error: "key_conflict" }, { status: 409 });
        }
        return NextResponse.json({ error: "invalid_path" }, { status: 400 });
    }

    const id = createId();
    const now = Date.now();
    const key = folderKeepKey(joinPath(path, name));
    await getStorage().save(mainFileObjectKey(id), new Uint8Array());
    await db.insert(files).values({
        id,
        userId: user.id,
        channelId,
        spaceKey: spaceKeyFor(channelId),
        key,
        parentPath: parentPath(key),
        mimeType: "application/octet-stream",
        size: 0,
        body: "",
        approvalStatus: "draft",
        createdAt: now,
        updatedAt: now,
    });
    await reindexStoredFile(db, id);

    return NextResponse.json({ id, key }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
    const authError = await requireConsoleAuth();
    if (authError) return authError;

    const user = await getCurrentUser();
    const db = getDb();
    const channelIdRaw = req.nextUrl.searchParams.get("channelId");
    const channelId = channelIdRaw || null;
    const folderPath = normalizePath(req.nextUrl.searchParams.get("path"));

    try {
        await resolveOwnedChannel(db, user.id, channelId);
        const folder = await inspectFolder(db, user.id, channelId, folderPath);
        if (!folder.keep && !folder.hasContent) {
            return NextResponse.json({ error: "not_found" }, { status: 404 });
        }
        if (folder.hasContent) {
            return NextResponse.json({ error: "folder_not_empty" }, { status: 409 });
        }
        const file = folder.keep!;
        const storage = getStorage();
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
        return new NextResponse(null, { status: 204 });
    } catch (err) {
        if (err instanceof FileNotFoundError) {
            return NextResponse.json({ error: "channel_not_found" }, { status: 404 });
        }
        if (err instanceof FilePathError) {
            return NextResponse.json({ error: "invalid_path" }, { status: 400 });
        }
        throw err;
    }
}
