import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db/index";
import { files } from "@/db/schema";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import FilePreviewBody from "@/components/FilePreviewBody";
import { t } from "@/lib/i18n";
import { getConsoleLang } from "@/lib/console-lang";
import { basename, isNoteKey } from "@/lib/file-path";
import { canRenderImage } from "@/lib/file-limits";
import { isAllowedFileUrl } from "@/lib/file-url";
import { getStorage, mainFileObjectKey } from "@/lib/storage";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ fileId: string }> };

export default async function ConsoleFilePreviewPage({ params }: Props) {
    const { fileId } = await params;
    const l = await getConsoleLang();
    const user = await getCurrentUser();
    const db = getDb();
    const [file] = await db
        .select()
        .from(files)
        .where(and(eq(files.id, fileId), eq(files.userId, user.id)))
        .limit(1);
    if (!file) notFound();

    const contentHref = `/console/api/files/${file.id}/content`;
    const downloadHref = file.sourceUrl && isAllowedFileUrl(file.sourceUrl) ? file.sourceUrl : `${contentHref}?download=1`;
    const approved = file.approvalStatus === "approved";
    const downloadOnly = Boolean(file.sourceUrl && isNoteKey(file.key));
    let text = "";
    let src = contentHref;

    if (file.sourceUrl) {
        if (!isAllowedFileUrl(file.sourceUrl)) notFound();
        if (canRenderImage(file.key, file.mimeType, approved) && !downloadOnly) {
            src = file.sourceUrl;
        }
    } else {
        const data = await getStorage().read(mainFileObjectKey(file.id));
        if (!data) notFound();
        text = isNoteKey(file.key) ? new TextDecoder().decode(data) : "";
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
                <h1 className="text-3xl font-bold text-gray-900 mb-8">{basename(file.key)}</h1>
                <FilePreviewBody
                    name={file.key}
                    mimeType={file.mimeType}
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
