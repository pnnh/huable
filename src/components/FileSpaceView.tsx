"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import FilesTreeTable, { type FileTreeItem } from "@/components/FilesTreeTable";
import CreateFolderDialog from "@/components/CreateFolderDialog";
import NewFileMenu from "@/components/NewFileMenu";
import type { LangKey } from "@/lib/language";

export default function FileSpaceView({
    lang,
    title,
    items,
    path,
    channelId,
    spaceHref,
    labels,
}: {
    lang: LangKey;
    title: string;
    items: FileTreeItem[];
    path: string;
    channelId: string | null;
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
        back: string;
        deleteFile: string;
        deleteFileConfirm: string;
        deleteFolder: string;
        deleteFolderConfirm: string;
        viewMore?: string;
        batchDelete: string;
        batchDeleteConfirm: string;
        selectAllPageFiles: string;
        selectFile: string;
        batchActionFailed: string;
    };
}) {
    const router = useRouter();
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const [visibleFileIds, setVisibleFileIds] = useState<string[]>([]);
    const [busy, setBusy] = useState(false);
    const query = new URLSearchParams();
    if (path) query.set("path", path);
    if (channelId) query.set("channelId", channelId);
    const qs = query.toString();
    const uploadHref = `/console/files/upload${qs ? `?${qs}` : ""}`;
    const newHref = `/console/files/new${qs ? `?${qs}` : ""}`;
    const urlHref = `/console/files/from-url${qs ? `?${qs}` : ""}`;
    const allSelected = visibleFileIds.length > 0 && visibleFileIds.every((id) => selectedIds.has(id));

    const handleVisible = useCallback((ids: string[]) => {
        setVisibleFileIds(ids);
        setSelectedIds((current) => new Set([...current].filter((id) => ids.includes(id))));
    }, []);

    function toggleFile(id: string) {
        setSelectedIds((current) => {
            const next = new Set(current);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    }

    function toggleAll() {
        setSelectedIds(allSelected ? new Set() : new Set(visibleFileIds));
    }

    async function runBatchDelete() {
        if (selectedIds.size === 0) return;
        if (!window.confirm(labels.batchDeleteConfirm)) return;
        setBusy(true);
        try {
            const res = await fetch("/console/api/files/batch-delete", {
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
                    {path && <p className="text-sm text-gray-500 mt-1">{path}</p>}
                </div>
                <div className="flex items-center gap-3 flex-wrap justify-end">
                    <button
                        type="button"
                        disabled={selectedIds.size === 0 || busy}
                        onClick={runBatchDelete}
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
                    <Link href={uploadHref} className="inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-md hover:bg-gray-50">
                        {labels.uploadFiles}
                    </Link>
                    <NewFileMenu
                        newHref={newHref}
                        urlHref={urlHref}
                        labels={{ newNote: labels.newNote, addFromUrl: labels.addFromUrl }}
                    />
                </div>
            </div>
            {items.length === 0 ? (
                <p className="text-gray-500">{labels.noFilesYet}</p>
            ) : (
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
            )}
        </>
    );
}
