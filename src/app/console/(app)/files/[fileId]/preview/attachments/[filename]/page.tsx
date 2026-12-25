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
import { canRenderImage } from "@/lib/file-limits";
import { isAllowedFileUrl } from "@/lib/file-url";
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

    const contentHref = `/console/api/files/${file.id}/attachments/${encodeURIComponent(attachment.filename)}`;
    const downloadHref = attachment.sourceUrl && isAllowedFileUrl(attachment.sourceUrl)
        ? attachment.sourceUrl
        : `${contentHref}?download=1`;
    const approved = file.approvalStatus === "approved";
    const downloadOnly = Boolean(attachment.sourceUrl && isNoteKey(attachment.filename));
    let text = "";
    let src = contentHref;

    if (attachment.sourceUrl) {
        if (!isAllowedFileUrl(attachment.sourceUrl)) notFound();
        if (canRenderImage(attachment.filename, attachment.mimeType, approved) && !downloadOnly) {
            src = attachment.sourceUrl;
        }
    } else {
        const data = await getStorage().read(attachmentObjectKey(fileId, filename));
        if (!data) notFound();
        text = isNoteKey(attachment.filename) ? new TextDecoder().decode(data) : "";
    }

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
                    src={src}
                    downloadHref={downloadHref}
                    downloadLabel={t(l, "download")}
                    approved={approved}
                    downloadOnly={downloadOnly}
                />
            </main>
            <SiteFooter lang={l} />
        </>
    );
}
