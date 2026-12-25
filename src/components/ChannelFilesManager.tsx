"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import FilesTreeTable, { type FileTreeItem } from "@/components/FilesTreeTable";
import CreateFolderDialog from "@/components/CreateFolderDialog";
import ChannelSearch from "@/components/ChannelSearch";
import ApprovalStatusBadge from "@/components/ApprovalStatusBadge";
import FileDeleteButton from "@/components/FileDeleteButton";
import NewFileMenu from "@/components/NewFileMenu";
import type { LangKey } from "@/lib/language";
import { Suspense } from "react";

const DATE_LOCALE: Record<LangKey, string> = {
    en: "en-US",
    zh: "zh-CN",
};

export type ChannelSearchItem = {
    id: string;
    title: string;
    directory: string;
    updatedAt: number;
    approvalStatus: "draft" | "pending" | "approved" | "rejected";
};

export default function ChannelFilesManager({
    lang,
    title,
    items,
    searchItems,
    query,
    page,
    totalPages,
    path,
    channelId,
    spaceHref,
    labels,
}: {
    lang: LangKey;
    title: string;
    items: FileTreeItem[];
    searchItems: ChannelSearchItem[] | null;
    query: string;
    page: number;
    totalPages: number;
    path: string;
    channelId: string;
    spaceHref: string;
    labels: {
        newDirectory: string;
        directoryName: string;
        directoryNameRequired: string;
        nameConflict: string;
        save: string;
        cancel: string;
        uploadFiles: string;
        newNote: string;
        addFromUrl: string;
        fileName: string;
        fileStatus: string;
        updated: string;
        statusDraft: string;
        statusPending: string;
        statusApproved: string;
        statusRejected: string;
        noContentInDirectory: string;
        noFilesYet: string;
        noFilesFound: string;
        back: string;
        deleteFile: string;
        deleteFileConfirm: string;
        deleteFolder: string;
        deleteFolderConfirm: string;
        searchFiles: string;
        batchPublish: string;
        batchDelete: string;
        batchPublishConfirm: string;
        batchDeleteConfirm: string;
        selectAllPageFiles: string;
        selectFile: string;
        viewMore: string;
        batchActionFailed: string;
        prev: string;
        next: string;
    };
}) {
    const router = useRouter();
    const searching = searchItems !== null;
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const [visibleFileIds, setVisibleFileIds] = useState<string[]>([]);
    const [busy, setBusy] = useState(false);

    const pageHref = (nextPage: number) => {
        const params = new URLSearchParams();
        if (path && !query) params.set("path", path);
        if (query) params.set("q", query);
        if (nextPage > 1) params.set("page", String(nextPage));
        const qs = params.toString();
        return `${spaceHref}${qs ? `?${qs}` : ""}`;
    };

    const uploadQuery = new URLSearchParams();
    if (path) uploadQuery.set("path", path);
    uploadQuery.set("channelId", channelId);
    const qs = uploadQuery.toString();

    const handleVisible = useCallback((ids: string[]) => {
        setVisibleFileIds(ids);
        setSelectedIds((current) => new Set([...current].filter((id) => ids.includes(id))));
    }, []);

    const searchVisibleIds = useMemo(() => searchItems?.map((item) => item.id) ?? [], [searchItems]);
    const activeVisibleIds = searching ? searchVisibleIds : visibleFileIds;
    const allSelected = activeVisibleIds.length > 0 && activeVisibleIds.every((id) => selectedIds.has(id));
    const someSelected = activeVisibleIds.some((id) => selectedIds.has(id));

    function toggleFile(id: string) {
        setSelectedIds((current) => {
            const next = new Set(current);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    }

    function toggleAll() {
        setSelectedIds(allSelected ? new Set() : new Set(activeVisibleIds));
    }

    async function runBatch(action: "publish" | "delete") {
        if (selectedIds.size === 0) return;
        const confirmed = window.confirm(action === "publish" ? labels.batchPublishConfirm : labels.batchDeleteConfirm);
        if (!confirmed) return;
        setBusy(true);
        try {
            const res = await fetch(`/console/api/files/batch-${action}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ channelId, ids: [...selectedIds] }),
            });
            if (!res.ok) {
                window.alert(labels.batchActionFailed);
                return;
            }
            setSelectedIds(new Set());
            router.refresh();
        } finally {
            setBusy(false);
        }
    }

    return (
        <>
            <div className="flex items-center justify-between mb-8 gap-4">
                <div>
                    <Link href="/console" className="text-sm text-gray-500 hover:text-gray-700">← {labels.back}</Link>
                    <h1 className="text-2xl font-bold text-gray-900 mt-2">{title}</h1>
                    {path && !searching && <p className="text-sm text-gray-500 mt-1">{path}</p>}
                </div>
                <div className="flex items-center gap-3 flex-wrap justify-end">
                    <button
                        type="button"
                        disabled={selectedIds.size === 0 || busy}
                        onClick={() => runBatch("publish")}
                        className="inline-flex items-center px-4 py-2 bg-amber-600 text-white text-sm font-medium rounded-md hover:bg-amber-700 disabled:opacity-50"
                    >
                        {labels.batchPublish}
                    </button>
                    <button
                        type="button"
                        disabled={selectedIds.size === 0 || busy}
                        onClick={() => runBatch("delete")}
                        className="inline-flex items-center px-4 py-2 border border-red-200 text-red-600 text-sm font-medium rounded-md hover:bg-red-50 disabled:opacity-50"
                    >
                        {labels.batchDelete}
                    </button>
                    <CreateFolderDialog
                        channelId={channelId}
                        path={path}
                        labels={{
                            newDirectory: labels.newDirectory,
                            directoryName: labels.directoryName,
                            directoryNameRequired: labels.directoryNameRequired,
                            nameConflict: labels.nameConflict,
                            save: labels.save,
                            cancel: labels.cancel,
                        }}
                    />
                    <Link href={`/console/files/upload?${qs}`} className="inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-md hover:bg-gray-50">
                        {labels.uploadFiles}
                    </Link>
                    <NewFileMenu
                        newHref={`/console/files/new?${qs}`}
                        urlHref={`/console/files/from-url?${qs}`}
                        labels={{ newNote: labels.newNote, addFromUrl: labels.addFromUrl }}
                    />
                </div>
            </div>
            <div className="mb-6">
                <Suspense>
                    <ChannelSearch placeholder={labels.searchFiles} defaultValue={query} />
                </Suspense>
            </div>
            {searching ? (
                searchItems.length === 0 ? (
                    <p className="text-gray-500">{labels.noFilesFound}</p>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="text-xs text-gray-500 uppercase border-b border-gray-200">
                                    <tr>
                                        <th className="py-3 pr-3 w-8">
                                            <input
                                                type="checkbox"
                                                checked={allSelected}
                                                ref={(node) => {
                                                    if (node) node.indeterminate = someSelected && !allSelected;
                                                }}
                                                onChange={toggleAll}
                                                aria-label={labels.selectAllPageFiles}
                                            />
                                        </th>
                                        <th className="py-3 pr-4">{labels.fileName}</th>
                                        <th className="py-3 pr-4">{labels.fileStatus}</th>
                                        <th className="py-3 pr-4">{labels.updated}</th>
                                        <th className="py-3"></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {searchItems.map((item) => (
                                        <tr key={item.id}>
                                            <td className="py-3 pr-3">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedIds.has(item.id)}
                                                    onChange={() => toggleFile(item.id)}
                                                    aria-label={labels.selectFile}
                                                />
                                            </td>
                                            <td className="py-3 pr-4">
                                                <Link href={`/console/files/${item.id}`} className="text-blue-600 hover:underline font-medium">
                                                    {item.title}
                                                </Link>
                                                <div className="mt-1 text-xs text-gray-500">
                                                    {item.directory ? (
                                                        <Link href={`${spaceHref}?path=${encodeURIComponent(item.directory)}`} className="hover:underline">
                                                            {item.directory}
                                                        </Link>
                                                    ) : (
                                                        <span>/</span>
                                                    )}
                                                    <span className="mx-2">·</span>
                                                    <time>{new Date(item.updatedAt).toLocaleDateString(DATE_LOCALE[lang])}</time>
                                                </div>
                                            </td>
                                            <td className="py-3 pr-4">
                                                <ApprovalStatusBadge
                                                    status={item.approvalStatus}
                                                    labels={{
                                                        statusDraft: labels.statusDraft,
                                                        statusPending: labels.statusPending,
                                                        statusApproved: labels.statusApproved,
                                                        statusRejected: labels.statusRejected,
                                                    }}
                                                />
                                            </td>
                                            <td className="py-3 pr-4 text-gray-500">{new Date(item.updatedAt).toLocaleDateString(DATE_LOCALE[lang])}</td>
                                            <td className="py-3">
                                                <FileDeleteButton
                                                    fileId={item.id}
                                                    channelId={channelId}
                                                    labels={{ delete: labels.deleteFile, confirm: labels.deleteFileConfirm }}
                                                />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {totalPages > 1 && (
                            <div className="mt-10 flex items-center justify-between text-sm text-gray-500">
                                {page > 1 ? (
                                    <Link href={pageHref(page - 1)} className="px-3 py-1 rounded border border-gray-300 hover:bg-gray-50">
                                        {labels.prev}
                                    </Link>
                                ) : <span />}
                                <span>{page} / {totalPages}</span>
                                {page < totalPages ? (
                                    <Link href={pageHref(page + 1)} className="px-3 py-1 rounded border border-gray-300 hover:bg-gray-50">
                                        {labels.next}
                                    </Link>
                                ) : <span />}
                            </div>
                        )}
                    </>
                )
            ) : items.length === 0 ? (
                <p className="text-gray-500">{labels.noFilesYet}</p>
            ) : (
                <>
                    <FilesTreeTable
                        lang={lang}
                        items={items}
                        spaceHref={spaceHref}
                        channelId={channelId}
                        selectable
                        selectedIds={selectedIds}
                        onToggleFile={toggleFile}
                        onToggleAll={toggleAll}
                        onVisibleFileIdsChange={handleVisible}
                        labels={{
                            fileName: labels.fileName,
                            fileStatus: labels.fileStatus,
                            updated: labels.updated,
                            statusDraft: labels.statusDraft,
                            statusPending: labels.statusPending,
                            statusApproved: labels.statusApproved,
                            statusRejected: labels.statusRejected,
                            noContentInDirectory: labels.noContentInDirectory,
                            deleteFile: labels.deleteFile,
                            deleteFileConfirm: labels.deleteFileConfirm,
                            deleteFolder: labels.deleteFolder,
                            deleteFolderConfirm: labels.deleteFolderConfirm,
                            selectAllPageFiles: labels.selectAllPageFiles,
                            selectFile: labels.selectFile,
                            viewMore: labels.viewMore,
                        }}
                    />
                    {totalPages > 1 && (
                        <div className="mt-10 flex items-center justify-between text-sm text-gray-500">
                            {page > 1 ? (
                                <Link href={pageHref(page - 1)} className="px-3 py-1 rounded border border-gray-300 hover:bg-gray-50">
                                    {labels.prev}
                                </Link>
                            ) : <span />}
                            <span>{page} / {totalPages}</span>
                            {page < totalPages ? (
                                <Link href={pageHref(page + 1)} className="px-3 py-1 rounded border border-gray-300 hover:bg-gray-50">
                                    {labels.next}
                                </Link>
                            ) : <span />}
                        </div>
                    )}
                </>
            )}
        </>
    );
}
