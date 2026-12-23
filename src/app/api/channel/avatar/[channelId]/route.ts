import { NextRequest, NextResponse } from "next/server";
import { getAvatarStorage } from "@/lib/storage";

type Props = { params: Promise<{ channelId: string }> };

export async function GET(_req: NextRequest, { params }: Props) {
    const { channelId } = await params;

    if (!channelId || !/^[a-zA-Z0-9_-]+$/.test(channelId)) {
        return new NextResponse(null, { status: 400 });
    }

    const safe = channelId.replace(/[^a-zA-Z0-9_-]/g, "_");
    const avatarStorage = getAvatarStorage();
    const result = await avatarStorage.read(`avatars/channel/${safe}`);

    if (!result) {
        return new NextResponse(null, { status: 404 });
    }

    return new NextResponse(Buffer.from(result.data), {
        headers: {
            "Content-Type": result.mimeType,
            "Cache-Control": "public, max-age=60",
        },
    });
}
