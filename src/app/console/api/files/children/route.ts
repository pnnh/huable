import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db/index";
import { requireConsoleAuth } from "../../_auth";
import { FileNotFoundError, resolveOwnedChannel } from "@/lib/file-store";
import { FilePathError, normalizePath, spaceKeyFor } from "@/lib/file-path";
import { listDirectorySlice } from "@/lib/directory-query";
import { TREE_EXPAND_LIMIT } from "@/lib/pagination";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
    const authError = await requireConsoleAuth();
    if (authError) return authError;

    const user = await getCurrentUser();
    const db = getDb();
    const channelId = req.nextUrl.searchParams.get("channelId");
    const path = normalizePath(req.nextUrl.searchParams.get("path"));

    try {
        await resolveOwnedChannel(db, user.id, channelId);
        const result = await listDirectorySlice(
            db,
            { kind: "owned-space", userId: user.id, spaceKey: spaceKeyFor(channelId) },
            path,
            TREE_EXPAND_LIMIT,
        );
        return NextResponse.json(result);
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
