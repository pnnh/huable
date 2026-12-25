import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db/index";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import FileSpaceView from "@/components/FileSpaceView";
import { t } from "@/lib/i18n";
import { getConsoleLang } from "@/lib/console-lang";
import { listDirectoryPage } from "@/lib/directory-query";
import { normalizePath } from "@/lib/file-path";
import { PAGE_SIZE, parsePage } from "@/lib/pagination";
import Link from "next/link";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ path?: string; page?: string }> };

export default async function PrivateSpacePage({ searchParams }: Props) {
    const l = await getConsoleLang();
    const sp = await searchParams;
    const path = normalizePath(sp.path);
    const page = parsePage(sp.page);
    const user = await getCurrentUser();
    const db = getDb();
    const scope = { kind: "owned-space" as const, userId: user.id, spaceKey: "private" };
    const directory = await listDirectoryPage(db, scope, path, page);
    const totalPages = Math.max(1, Math.ceil(directory.total / PAGE_SIZE));
    const currentPage = Math.min(page, totalPages);
    const items = currentPage === page ? directory.items : (await listDirectoryPage(db, scope, path, currentPage)).items;

    const pageHref = (nextPage: number) => {
        const params = new URLSearchParams();
        if (path) params.set("path", path);
        if (nextPage > 1) params.set("page", String(nextPage));
        const qs = params.toString();
        return `/console/spaces/private${qs ? `?${qs}` : ""}`;
    };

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
                        addFromUrl: t(l, "addFromUrl"),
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
                        viewMore: t(l, "viewMore"),
                        batchDelete: t(l, "batchDelete"),
                        batchDeleteConfirm: t(l, "batchDeleteConfirm"),
                        selectAllPageFiles: t(l, "selectAllPageFiles"),
                        selectFile: t(l, "selectFile"),
                        batchActionFailed: t(l, "batchActionFailed"),
                    }}
                />
                {totalPages > 1 && (
                    <div className="mt-10 flex items-center justify-between text-sm text-gray-500">
                        {currentPage > 1 ? (
                            <Link href={pageHref(currentPage - 1)} className="px-3 py-1 rounded border border-gray-300 hover:bg-gray-50">
                                {t(l, "prev")}
                            </Link>
                        ) : <span />}
                        <span>{currentPage} / {totalPages}</span>
                        {currentPage < totalPages ? (
                            <Link href={pageHref(currentPage + 1)} className="px-3 py-1 rounded border border-gray-300 hover:bg-gray-50">
                                {t(l, "next")}
                            </Link>
                        ) : <span />}
                    </div>
                )}
            </main>
            <SiteFooter lang={l} />
        </>
    );
}
