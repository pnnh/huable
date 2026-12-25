import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db/index";
import { fileAttachments, files } from "@/db/schema";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import FilePreviewBody from "@/components/FilePreviewBody";
import { t } from "@/lib/i18n";
import { getConsoleLang } from "@/lib/console-lang";
import { isNoteKey } from "@/lib/file-path";
import { attachmentObjectKey, getStorage } from "@/lib/storage";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ fileId: string; filename: string }> };

export default async function ConsoleAttachmentPreviewPage({ params }: Props) {
    const { fileId, filename } = await params;
    const l = await getConsoleLang();
    const user = await getCurrentUser();
    const db = getDb();
    const [file] = await db
        .select()
        .from(files)
        .where(and(eq(files.id, fileId), eq(files.userId, user.id)))
        .limit(1);
    if (!file) notFound();

    const [attachment] = await db
        .select()
        .from(fileAttachments)
        .where(and(eq(fileAttachments.fileId, fileId), eq(fileAttachments.filename, filename)))
        .limit(1);
    if (!attachment) notFound();

    const data = await getStorage().read(attachmentObjectKey(fileId, filename));
    if (!data) notFound();

    const contentHref = `/console/api/files/${file.id}/attachments/${encodeURIComponent(attachment.filename)}`;
    const text = isNoteKey(attachment.filename) ? new TextDecoder().decode(data) : "";

    return (
        <>
            <SiteHeader lang={l} />
            <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="mb-4 text-sm">
                    <Link href={`/console/files/${file.id}`} className="text-blue-600 hover:underline">
                        ← {file.key}
                    </Link>
                </div>
                <h1 className="text-3xl font-bold text-gray-900 mb-8">{attachment.filename}</h1>
                <FilePreviewBody
                    name={attachment.filename}
                    mimeType={attachment.mimeType}
                    text={text}
                    src={contentHref}
                    downloadHref={`${contentHref}?download=1`}
                    downloadLabel={t(l, "download")}
                />
            </main>
            <SiteFooter lang={l} />
        </>
    );
}
