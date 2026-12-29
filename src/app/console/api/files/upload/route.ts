import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db/index";
import { createId, files } from "@/db/schema";
import { requireConsoleAuth } from "../../_auth";
import { MAX_FILE_SIZE_BYTES, detectMimeType } from "@/lib/file-limits";
import { assertValidKey, hasExtension, joinPath, normalizePath, parentPath, spaceKeyFor } from "@/lib/file-path";
import { FileConflictError, FileNotFoundError, assertUniqueKey, resolveOwnedChannel } from "@/lib/file-store";
import { reindexStoredFile } from "@/lib/file-index";
import { getStorage, mainFileObjectKey } from "@/lib/storage";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
    const authError = await requireConsoleAuth();
    if (authError) return authError;

    const user = await getCurrentUser();
    const db = getDb();
    const formData = await req.formData();
    const file = formData.get("file");
    const channelIdRaw = formData.get("channelId");
    const channelId = typeof channelIdRaw === "string" && channelIdRaw ? channelIdRaw : null;
    const path = normalizePath(typeof formData.get("path") === "string" ? String(formData.get("path")) : "");

    if (!file || !(file instanceof File)) {
        return NextResponse.json({ error: "invalid_file" }, { status: 400 });
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
        return NextResponse.json({ error: "file_too_large" }, { status: 413 });
    }
    if (!hasExtension(file.name)) {
        return NextResponse.json({ error: "invalid_file" }, { status: 400 });
    }

    const key = joinPath(path, file.name);
    try {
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
    const data = new Uint8Array(await file.arrayBuffer());
    await getStorage().save(mainFileObjectKey(id), data);
    await db.insert(files).values({
        id,
        userId: user.id,
        channelId,
        spaceKey: spaceKeyFor(channelId),
        key,
        parentPath: parentPath(key),
        mimeType: detectMimeType(file.name, file.type),
        size: data.byteLength,
        body: "",
        approvalStatus: "draft",
        createdAt: now,
        updatedAt: now,
    });
    await reindexStoredFile(db, id);

    return NextResponse.json({ id, key }, { status: 201 });
}
