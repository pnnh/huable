import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db/index";
import { channels, fileAttachments, files } from "@/db/schema";
import { isKeepKey } from "@/lib/file-path";
import { ownedFileResponse, redirectToSourceUrl } from "@/lib/file-response";
import { isAllowedFileUrl } from "@/lib/file-url";
import { attachmentObjectKey, getStorage } from "@/lib/storage";

export const runtime = "nodejs";

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ fileId: string; filename: string }> },
) {
    const { fileId, filename } = await params;
    const db = getDb();
    const [file] = await db.select().from(files).where(eq(files.id, fileId)).limit(1);
    if (!file || !file.channelId || file.approvalStatus !== "approved" || isKeepKey(file.key)) {
        return new NextResponse("Not found", { status: 404 });
    }
    const [channel] = await db.select().from(channels).where(eq(channels.id, file.channelId)).limit(1);
    if (!channel || channel.approvalStatus !== "approved") {
        return new NextResponse("Not found", { status: 404 });
    }
    const [attachment] = await db
        .select()
        .from(fileAttachments)
        .where(and(eq(fileAttachments.fileId, fileId), eq(fileAttachments.filename, filename)))
        .limit(1);
    if (!attachment) return new NextResponse("Not found", { status: 404 });

    if (attachment.sourceUrl) {
        if (!isAllowedFileUrl(attachment.sourceUrl)) {
            return new NextResponse("Not found", { status: 404 });
        }
        return redirectToSourceUrl(attachment.sourceUrl);
    }

    const data = await getStorage().read(attachmentObjectKey(fileId, filename));
    if (!data) return new NextResponse("Not found", { status: 404 });

    return ownedFileResponse(
        data,
        attachment.mimeType,
        attachment.filename,
        req.nextUrl.searchParams.get("download") === "1",
    );
}
