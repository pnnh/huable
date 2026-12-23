import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db/index";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import FileSpaceView from "@/components/FileSpaceView";
import { t } from "@/lib/i18n";
import { getConsoleLang } from "@/lib/console-lang";
import { listDirectoryEntries, listSpaceFiles } from "@/lib/file-store";
import { normalizePath } from "@/lib/file-path";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ path?: string }> };

export default async function PrivateSpacePage({ searchParams }: Props) {
    const l = await getConsoleLang();
    const { path: rawPath } = await searchParams;
    const path = normalizePath(rawPath);
    const user = await getCurrentUser();
    const db = getDb();
    const items = listDirectoryEntries(await listSpaceFiles(db, user.id, null), path);

    return (
        <>
            <SiteHeader lang={l} />
            <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <FileSpaceView
                    lang={l}
                    title={t(l, "privateSpace")}
                    items={items}
                    path={path}
                    channelId={null}
                    spaceHref="/console/spaces/private"
                    labels={{
                        newDirectory: t(l, "newDirectory"),
                        directoryName: t(l, "directoryName"),
                        directoryNameRequired: t(l, "directoryNameRequired"),
                        nameConflict: t(l, "nameConflict"),
                        save: t(l, "save"),
                        cancel: t(l, "cancel"),
                        uploadFiles: t(l, "uploadFiles"),
                        newNote: t(l, "newNote"),
                        fileName: t(l, "fileName"),
                        fileStatus: t(l, "fileStatus"),
                        updated: t(l, "updated"),
                        statusDraft: t(l, "statusDraft"),
                        statusPending: t(l, "statusPending"),
                        statusApproved: t(l, "statusApproved"),
                        statusRejected: t(l, "statusRejected"),
                        noContentInDirectory: t(l, "noContentInDirectory"),
                        noFilesYet: t(l, "noFilesYet"),
                        back: t(l, "console"),
                        deleteFile: t(l, "deleteFile"),
                        deleteFileConfirm: t(l, "deleteFileConfirm"),
                        deleteFolder: t(l, "deleteFolder"),
                        deleteFolderConfirm: t(l, "deleteFolderConfirm"),
                    }}
                />
            </main>
            <SiteFooter lang={l} />
        </>
    );
}
