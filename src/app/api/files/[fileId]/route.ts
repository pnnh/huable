import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db/index";
import { channels, files } from "@/db/schema";
import { isKeepKey } from "@/lib/file-path";
import { getStorage, mainFileObjectKey } from "@/lib/storage";

export const runtime = "nodejs";

export async function GET(
    _req: NextRequest,
    { params }: { params: Promise<{ fileId: string }> },
) {
    const { fileId } = await params;
    const db = getDb();
    const [file] = await db.select().from(files).where(eq(files.id, fileId)).limit(1);
    if (!file || !file.channelId || file.approvalStatus !== "approved" || isKeepKey(file.key)) {
        return new NextResponse("Not found", { status: 404 });
    }
    const [channel] = await db.select().from(channels).where(eq(channels.id, file.channelId)).limit(1);
    if (!channel || channel.approvalStatus !== "approved") {
        return new NextResponse("Not found", { status: 404 });
    }

    const data = await getStorage().read(mainFileObjectKey(file.id));
    if (!data) return new NextResponse("Not found", { status: 404 });

    return new NextResponse(new Uint8Array(data), {
        headers: {
            "Content-Type": file.mimeType,
            "Content-Disposition": file.mimeType.startsWith("image/") ? "inline" : "attachment",
        },
    });
}
