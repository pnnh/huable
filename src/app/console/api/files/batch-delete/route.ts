import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db/index";
import { requireConsoleAuth } from "../../_auth";
import { FileNotFoundError, resolveOwnedChannel } from "@/lib/file-store";
import { deleteOwnedFiles, parseFileIds } from "@/lib/file-batch";
import { BATCH_LIMIT } from "@/lib/pagination";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
    const authError = await requireConsoleAuth();
    if (authError) return authError;

    const user = await getCurrentUser();
    const db = getDb();
    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const channelId = typeof body.channelId === "string" && body.channelId ? body.channelId : null;
    const ids = parseFileIds(body.ids);

    if (ids.length === 0 || ids.length > BATCH_LIMIT) {
        return NextResponse.json({ error: "invalid_request" }, { status: 400 });
    }

    if (channelId) {
        try {
            await resolveOwnedChannel(db, user.id, channelId);
        } catch (err) {
            if (err instanceof FileNotFoundError) {
                return NextResponse.json({ error: "channel_not_found" }, { status: 404 });
            }
            throw err;
        }
    }

    const result = await deleteOwnedFiles(db, user.id, channelId, ids);
    return NextResponse.json(result);
}
