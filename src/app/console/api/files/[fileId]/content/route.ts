import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db/index";
import { files } from "@/db/schema";
import { requireConsoleAuth } from "../../../_auth";
import { basename } from "@/lib/file-path";
import { ownedFileResponse, redirectToSourceUrl } from "@/lib/file-response";
import { isAllowedFileUrl } from "@/lib/file-url";
import { getStorage, mainFileObjectKey } from "@/lib/storage";

export const runtime = "nodejs";

type Props = { params: Promise<{ fileId: string }> };

export async function GET(req: NextRequest, { params }: Props) {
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
        return NextResponse.json({ error: "not_found" }, { status: 404 });
    }

    if (file.sourceUrl) {
        if (!isAllowedFileUrl(file.sourceUrl)) {
            return NextResponse.json({ error: "not_found" }, { status: 404 });
        }
        return redirectToSourceUrl(file.sourceUrl);
    }

    const data = await getStorage().read(mainFileObjectKey(file.id));
    if (!data) {
        return NextResponse.json({ error: "not_found" }, { status: 404 });
    }

    return ownedFileResponse(
        data,
        file.mimeType,
        basename(file.key),
        req.nextUrl.searchParams.get("download") === "1",
    );
}
