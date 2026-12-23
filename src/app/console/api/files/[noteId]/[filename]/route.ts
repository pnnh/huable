import { NextRequest, NextResponse } from "next/server";
import { getStorage } from "@/lib/storage";
import { getDb } from "@/db/index";
import { noteAttachments, notes, approvalEvents } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { requireConsoleAuth } from "../../../_auth";

async function revertToDraftAndVoidPendingEvent(db: ReturnType<typeof getDb>, noteId: string): Promise<void> {
    const now = Date.now();
    await db.update(notes).set({ approvalStatus: "draft", updatedAt: now }).where(eq(notes.id, noteId));
    await db
        .update(approvalEvents)
        .set({ isHandled: true, handledBy: null, result: null, handledAt: now })
        .where(and(eq(approvalEvents.noteId, noteId), eq(approvalEvents.isHandled, false)));
}

export const runtime = "nodejs";

type Params = { noteId: string; filename: string };

export async function DELETE(
    _req: NextRequest,
    { params }: { params: Promise<Params> }
) {
    const authError = await requireConsoleAuth();
    if (authError) return authError;

    const { noteId, filename } = await params;
    const db = getDb();
    const storage = getStorage();
    const user = await getCurrentUser();

    const [note] = await db
        .select({ userId: notes.userId, approvalStatus: notes.approvalStatus })
        .from(notes)
        .where(eq(notes.id, noteId))
        .limit(1);

    if (!note || (note.userId !== user.id && user.sysrole !== "admin")) {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    await db
        .delete(noteAttachments)
        .where(and(eq(noteAttachments.noteId, noteId), eq(noteAttachments.filename, filename)));

    if (note.approvalStatus !== "draft") {
        await revertToDraftAndVoidPendingEvent(db, noteId);
    }

    await storage.delete(noteId, filename).catch(() => undefined);

    return new NextResponse(null, { status: 204 });
}
