import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db/index";
import { approvalEvents, files } from "@/db/schema";
import { requireConsoleAuth } from "../../../_auth";
import { reindexStoredFile } from "@/lib/file-index";

export const runtime = "nodejs";

type Props = { params: Promise<{ fileId: string }> };

export async function POST(_req: NextRequest, { params }: Props) {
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
        return NextResponse.json({ error: "file_not_found" }, { status: 404 });
    }
    if (!file.channelId) {
        return NextResponse.json({ error: "channel_required" }, { status: 400 });
    }

    const now = Date.now();
    const isAdmin = user.sysrole === "admin";
    const approvalStatus = isAdmin ? "approved" : "pending";

    await db
        .update(files)
        .set({ approvalStatus, updatedAt: now })
        .where(eq(files.id, fileId));
    await reindexStoredFile(db, fileId);

    await db
        .update(approvalEvents)
        .set({ isHandled: true, handledBy: null, result: null, handledAt: now })
        .where(and(eq(approvalEvents.fileId, fileId), eq(approvalEvents.isHandled, false)));

    if (!isAdmin) {
        const [priorEvent] = await db
            .select({ id: approvalEvents.id })
            .from(approvalEvents)
            .where(eq(approvalEvents.fileId, fileId))
            .limit(1);
        await db.insert(approvalEvents).values({
            type: "file",
            fileId,
            action: priorEvent ? "updated" : "created",
            createdAt: now,
        });
    }

    return NextResponse.json({ id: fileId, approvalStatus });
}
