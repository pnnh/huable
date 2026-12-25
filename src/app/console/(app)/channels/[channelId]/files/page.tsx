import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db/index";
import { channels } from "@/db/schema";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ChannelFilesManager from "@/components/ChannelFilesManager";
import { t } from "@/lib/i18n";
import { getConsoleLang } from "@/lib/console-lang";
import { listDirectoryPage, searchFilesPage } from "@/lib/directory-query";
import { basename, normalizePath, parentPath, spaceKeyFor } from "@/lib/file-path";
import { clampSearchQuery, PAGE_SIZE, parsePage } from "@/lib/pagination";

export const dynamic = "force-dynamic";

type Props = {
    params: Promise<{ channelId: string }>;
    searchParams: Promise<{ path?: string; q?: string; page?: string }>;
};

export default async function ChannelFilesPage({ params, searchParams }: Props) {
    const l = await getConsoleLang();
    const { channelId } = await params;
    const sp = await searchParams;
    const path = normalizePath(sp.path);
    const query = clampSearchQuery(sp.q ?? "");
    const page = parsePage(sp.page);
    const user = await getCurrentUser();
    const db = getDb();
    const [channel] = await db
        .select()
        .from(channels)
        .where(and(eq(channels.id, channelId), eq(channels.userId, user.id)))
        .limit(1);
    if (!channel) notFound();

    const scope = { kind: "owned-space" as const, userId: user.id, spaceKey: spaceKeyFor(channelId) };
    const directory = query ? { items: [], total: 0 } : await listDirectoryPage(db, scope, path, page);
    const search = query
        ? await searchFilesPage(db, query, page, { userId: user.id, spaceKey: spaceKeyFor(channelId) })
        : null;
    const total = query ? search!.total : directory.total;
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    const currentPage = Math.min(page, totalPages);
    const items = !query && currentPage !== page
        ? (await listDirectoryPage(db, scope, path, currentPage)).items
        : directory.items;
    const searchRows = query
        ? (currentPage === page ? search!.rows : (await searchFilesPage(db, query, currentPage, { userId: user.id, spaceKey: spaceKeyFor(channelId) })).rows)
        : null;
    const searchItems = searchRows
        ? searchRows.map(({ file }) => ({
            id: file.id,
            title: basename(file.key),
            directory: parentPath(file.key),
            updatedAt: file.updatedAt,
            approvalStatus: file.approvalStatus,
        }))
        : null;

    return (
        <>
            <SiteHeader lang={l} />
            <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <ChannelFilesManager
                    lang={l}
                    title={channel.name}
                    items={items}
                    searchItems={searchItems}
                    query={query}
                    page={currentPage}
                    totalPages={totalPages}
                    path={path}
                    channelId={channelId}
                    spaceHref={`/console/channels/${channelId}/files`}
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
                        noFilesFound: t(l, "noFilesFound"),
                        back: t(l, "console"),
                        deleteFile: t(l, "deleteFile"),
                        deleteFileConfirm: t(l, "deleteFileConfirm"),
                        deleteFolder: t(l, "deleteFolder"),
                        deleteFolderConfirm: t(l, "deleteFolderConfirm"),
                        searchFiles: t(l, "searchFiles"),
                        batchPublish: t(l, "batchPublish"),
                        batchDelete: t(l, "batchDelete"),
                        batchPublishConfirm: t(l, "batchPublishConfirm"),
                        batchDeleteConfirm: t(l, "batchDeleteConfirm"),
                        selectAllPageFiles: t(l, "selectAllPageFiles"),
                        selectFile: t(l, "selectFile"),
                        viewMore: t(l, "viewMore"),
                        batchActionFailed: t(l, "batchActionFailed"),
                        prev: t(l, "prev"),
                        next: t(l, "next"),
                    }}
                />
            </main>
            <SiteFooter lang={l} />
        </>
    );
}
