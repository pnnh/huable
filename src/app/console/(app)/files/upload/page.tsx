import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import FileUploadQueue from "@/components/FileUploadQueue";
import { t } from "@/lib/i18n";
import { getConsoleLang } from "@/lib/console-lang";
import { normalizePath } from "@/lib/file-path";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ path?: string; channelId?: string }> };

export default async function FileUploadPage({ searchParams }: Props) {
    const l = await getConsoleLang();
    const sp = await searchParams;
    const path = normalizePath(sp.path);
    const channelId = sp.channelId || null;
    const backHref = channelId
        ? `/console/channels/${channelId}/files${path ? `?path=${encodeURIComponent(path)}` : ""}`
        : `/console/spaces/private${path ? `?path=${encodeURIComponent(path)}` : ""}`;

    return (
        <>
            <SiteHeader lang={l} />
            <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="flex items-center justify-between mb-8">
                    <h1 className="text-2xl font-bold text-gray-900">{t(l, "uploadFiles")}</h1>
                    <Link href={backHref} className="text-sm text-gray-600 hover:text-gray-900">{t(l, "cancel")}</Link>
                </div>
                <FileUploadQueue
                    channelId={channelId}
                    path={path}
                    labels={{
                        selectFiles: t(l, "selectFiles"),
                        startUpload: t(l, "startUpload"),
                        removeFile: t(l, "removeFile"),
                        queueFull: t(l, "queueFull"),
                        fileTooLarge: t(l, "fileTooLarge"),
                        nameConflict: t(l, "nameConflict"),
                        uploadFailedGeneric: t(l, "uploadFailedGeneric"),
                        uploadStatusPending: t(l, "uploadStatusPending"),
                        uploadStatusUploading: t(l, "uploadStatusUploading"),
                        uploadStatusSuccess: t(l, "uploadStatusSuccess"),
                        uploadStatusFailed: t(l, "uploadStatusFailed"),
                    }}
                />
            </main>
            <SiteFooter lang={l} />
        </>
    );
}
