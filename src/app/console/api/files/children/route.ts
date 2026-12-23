import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db/index";
import { requireConsoleAuth } from "../../_auth";
import { FileNotFoundError, listDirectoryEntries, listSpaceFiles, resolveOwnedChannel } from "@/lib/file-store";
import { FilePathError, normalizePath } from "@/lib/file-path";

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
        const spaceFiles = await listSpaceFiles(db, user.id, channelId);
        return NextResponse.json(listDirectoryEntries(spaceFiles, path));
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
