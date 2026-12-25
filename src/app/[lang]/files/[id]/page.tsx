import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { isValidLang } from "@/lib/language";
import type { LangKey } from "@/lib/language";
import { getDb } from "@/db/index";
import { channels, fileAttachments, files } from "@/db/schema";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import FilePreviewBody from "@/components/FilePreviewBody";
import { isKeepKey, isNoteKey } from "@/lib/file-path";
import { canRenderImage } from "@/lib/file-limits";
import { isAllowedFileUrl } from "@/lib/file-url";
import { getStorage, mainFileObjectKey } from "@/lib/storage";
import { t } from "@/lib/i18n";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ lang: string; id: string }> };

export default async function PublicFilePage({ params }: Props) {
    const { lang, id } = await params;
    if (!isValidLang(lang)) notFound();
    const l = lang as LangKey;

    const db = getDb();
    const [result] = await db
        .select()
        .from(files)
        .innerJoin(channels, eq(files.channelId, channels.id))
        .where(eq(files.id, id))
        .limit(1);

    if (
        !result ||
        result.files.approvalStatus !== "approved" ||
        result.channels.approvalStatus !== "approved" ||
        isKeepKey(result.files.key)
    ) {
        notFound();
    }

    const file = result.files;
    const channel = result.channels;
    const contentHref = `/api/files/${file.id}`;
    const downloadHref = file.sourceUrl && isAllowedFileUrl(file.sourceUrl) ? `${file.sourceUrl}` : `${contentHref}?download=1`;
    const downloadOnly = Boolean(file.sourceUrl && isNoteKey(file.key));
    let text = "";
    let src = contentHref;

    if (file.sourceUrl) {
        if (!isAllowedFileUrl(file.sourceUrl)) notFound();
        if (canRenderImage(file.key, file.mimeType, true) && !downloadOnly) {
            src = file.sourceUrl;
        }
    } else {
        const data = await getStorage().read(mainFileObjectKey(file.id));
        if (!data) notFound();
        text = isNoteKey(file.key) ? new TextDecoder().decode(data) : "";
    }

    const attachments = await db
        .select()
        .from(fileAttachments)
        .where(eq(fileAttachments.fileId, file.id));

    return (
        <>
            <SiteHeader lang={l} />
            <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="mb-4 text-sm text-gray-500">
                    <Link href={`/${l}/channels/${channel.id}`} className="hover:underline text-blue-600">
                        {channel.name}
                    </Link>
                    <span className="mx-2">·</span>
                    <time>{new Date(file.updatedAt).toLocaleDateString()}</time>
                </div>
                <h1 className="text-3xl font-bold text-gray-900 mb-8">{file.key}</h1>
                <FilePreviewBody
                    name={file.key}
                    mimeType={file.mimeType}
                    text={text}
                    src={src}
                    downloadHref={downloadHref}
                    downloadLabel={t(l, "download")}
                    approved
                    downloadOnly={downloadOnly}
                />
                {attachments.length > 0 && (
                    <div className="mt-10">
                        <h2 className="text-lg font-semibold text-gray-800 mb-3">{t(l, "attachments")}</h2>
                        <ul className="space-y-2">
                            {attachments.map((item) => (
                                <li key={item.id}>
                                    <a
                                        href={`/api/files/${file.id}/attachments/${encodeURIComponent(item.filename)}`}
                                        className="text-blue-600 hover:underline"
                                    >
                                        {item.filename}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </main>
            <SiteFooter lang={l} />
        </>
    );
}
