import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db/index";
import { createId, files } from "@/db/schema";
import { requireConsoleAuth } from "../../_auth";
import { assertValidKey, hasExtension, parentPath, spaceKeyFor } from "@/lib/file-path";
import { FileConflictError, FileNotFoundError, assertUniqueKey, resolveOwnedChannel } from "@/lib/file-store";
import { reindexStoredFile } from "@/lib/file-index";
import { isAllowedFileUrl, parseOptionalSize, resolveMimeType } from "@/lib/file-url";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
    const authError = await requireConsoleAuth();
    if (authError) return authError;

    const user = await getCurrentUser();
    const db = getDb();
    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const key = typeof body.key === "string" ? body.key.trim() : "";
    const channelId = typeof body.channelId === "string" && body.channelId ? body.channelId : null;
    const sourceUrl = typeof body.sourceUrl === "string" ? body.sourceUrl.trim() : "";

    if (!isAllowedFileUrl(sourceUrl)) {
        return NextResponse.json({ error: "invalid_url" }, { status: 400 });
    }

    try {
        assertValidKey(key);
        if (!hasExtension(key)) {
            return NextResponse.json({ error: "invalid_file" }, { status: 400 });
        }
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
    await db.insert(files).values({
        id,
        userId: user.id,
        channelId,
        spaceKey: spaceKeyFor(channelId),
        key,
        parentPath: parentPath(key),
        mimeType: resolveMimeType(key, body.mimeType),
        size: parseOptionalSize(body.size),
        body: "",
        sourceUrl,
        approvalStatus: "draft",
        createdAt: now,
        updatedAt: now,
    });
    await reindexStoredFile(db, id);

    return NextResponse.json({ id, key }, { status: 201 });
}
