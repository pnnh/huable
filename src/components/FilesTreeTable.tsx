"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { FaCaretRight, FaCaretDown, FaRegFolder, FaRegFileAlt } from "react-icons/fa";
import type { LangKey } from "@/lib/language";
import ApprovalStatusBadge from "@/components/ApprovalStatusBadge";
import FileDeleteButton from "@/components/FileDeleteButton";

export interface FileTreeItem {
    id: string;
    title: string;
    path: string;
    mimeType: string;
    kind: "directory" | "file";
    hasChildren: boolean;
    updatedAt: number;
    approvalStatus?: "draft" | "pending" | "approved" | "rejected";
}

interface Labels {
    fileName: string;
    fileStatus: string;
    updated: string;
    statusDraft: string;
    statusPending: string;
    statusApproved: string;
    statusRejected: string;
    noContentInDirectory: string;
    deleteFile: string;
    deleteFileConfirm: string;
    deleteFolder: string;
    deleteFolderConfirm: string;
    selectAllPageFiles?: string;
    selectFile?: string;
    viewMore?: string;
}

const DATE_LOCALE: Record<LangKey, string> = {
    en: "en-US",
    zh: "zh-CN",
};

export default function FilesTreeTable({
    lang,
    items,
    labels,
    spaceHref,
    channelId,
    selectable = false,
    selectedIds,
    onToggleFile,
    onToggleAll,
    onVisibleFileIdsChange,
}: {
    lang: LangKey;
    items: FileTreeItem[];
    labels: Labels;
    spaceHref: string;
    channelId: string | null;
    selectable?: boolean;
    selectedIds?: Set<string>;
    onToggleFile?: (id: string) => void;
    onToggleAll?: () => void;
    onVisibleFileIdsChange?: (ids: string[]) => void;
}) {
    const [visibleFileIds, setVisibleFileIds] = useState<string[]>([]);

    const registerFile = useCallback((id: string, visible: boolean) => {
        setVisibleFileIds((current) => {
            const next = visible
                ? current.includes(id) ? current : [...current, id]
                : current.filter((item) => item !== id);
            return next;
        });
    }, []);

    useEffect(() => {
        onVisibleFileIdsChange?.(visibleFileIds);
    }, [visibleFileIds, onVisibleFileIdsChange]);

    const allVisibleSelected = visibleFileIds.length > 0 && visibleFileIds.every((id) => selectedIds?.has(id));
    const someVisibleSelected = visibleFileIds.some((id) => selectedIds?.has(id));

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
                <thead className="text-xs text-gray-500 uppercase border-b border-gray-200">
                    <tr>
                        {selectable && (
                            <th className="py-3 pr-3 w-8">
                                <input
                                    type="checkbox"
                                    checked={allVisibleSelected}
                                    ref={(node) => {
                                        if (node) node.indeterminate = someVisibleSelected && !allVisibleSelected;
                                    }}
                                    onChange={() => onToggleAll?.()}
                                    aria-label={labels.selectAllPageFiles}
                                />
                            </th>
                        )}
                        <th className="py-3 pr-4">{labels.fileName}</th>
                        <th className="py-3 pr-4">{labels.fileStatus}</th>
                        <th className="py-3 pr-4">{labels.updated}</th>
                        <th className="py-3"></th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {items.map((item) => (
                        <TreeRow
                            key={item.id}
                            lang={lang}
                            item={item}
                            depth={0}
                            labels={labels}
                            spaceHref={spaceHref}
                            channelId={channelId}
                            selectable={selectable}
                            selectedIds={selectedIds}
                            onToggleFile={onToggleFile}
                            registerFile={registerFile}
                        />
                    ))}
                </tbody>
            </table>
        </div>
    );
}

function TreeRow({
    lang,
    item,
    depth,
    labels,
    spaceHref,
    channelId,
    selectable,
    selectedIds,
    onToggleFile,
    registerFile,
}: {
    lang: LangKey;
    item: FileTreeItem;
    depth: number;
    labels: Labels;
    spaceHref: string;
    channelId: string | null;
    selectable: boolean;
    selectedIds?: Set<string>;
    onToggleFile?: (id: string) => void;
    registerFile: (id: string, visible: boolean) => void;
}) {
    const [expanded, setExpanded] = useState(false);
    const [children, setChildren] = useState<FileTreeItem[] | null>(null);
    const [hasMore, setHasMore] = useState(false);
    const [loading, setLoading] = useState(false);
    const isDirectory = item.kind === "directory";
    const canSelect = selectable && depth === 0 && !isDirectory;

    useEffect(() => {
        if (!canSelect) return;
        registerFile(item.id, true);
        return () => registerFile(item.id, false);
    }, [canSelect, item.id, registerFile]);

    async function toggleExpand() {
        const next = !expanded;
        setExpanded(next);
        if (next && children === null) {
            setLoading(true);
            try {
                const params = new URLSearchParams({ path: item.path });
                if (channelId) params.set("channelId", channelId);
                const res = await fetch(`/console/api/files/children?${params.toString()}`);
                const data = (await res.json()) as { items: FileTreeItem[]; hasMore: boolean };
                setChildren(data.items ?? []);
                setHasMore(Boolean(data.hasMore));
            } finally {
                setLoading(false);
            }
        }
    }

    const href = isDirectory
        ? `${spaceHref}?path=${encodeURIComponent(item.path)}`
        : `/console/files/${item.id}`;
    const colSpan = selectable ? 5 : 4;

    return (
        <>
            <tr>
                {selectable && (
                    <td className="py-3 pr-3">
                        {canSelect && (
                            <input
                                type="checkbox"
                                checked={selectedIds?.has(item.id) ?? false}
                                onChange={() => onToggleFile?.(item.id)}
                                aria-label={labels.selectFile}
                            />
                        )}
                    </td>
                )}
                <td className="py-3 pr-4">
                    <div className="flex items-center gap-2" style={{ paddingLeft: depth * 20 }}>
                        {isDirectory ? (
                            <button type="button" onClick={toggleExpand} className="flex-none text-gray-400 hover:text-gray-600">
                                {expanded ? <FaCaretDown size={12} /> : <FaCaretRight size={12} />}
                            </button>
                        ) : (
                            <span className="inline-block w-3 flex-none" />
                        )}
                        {isDirectory ? (
                            <FaRegFolder className="flex-none text-gray-400" size={14} />
                        ) : (
                            <FaRegFileAlt className="flex-none text-gray-400" size={14} />
                        )}
                        <Link href={href} className="text-blue-600 hover:underline font-medium">
                            {item.title}
                        </Link>
                    </div>
                </td>
                <td className="py-3 pr-4">
                    {isDirectory ? "—" : <ApprovalStatusBadge status={item.approvalStatus ?? "draft"} labels={labels} />}
                </td>
                <td className="py-3 pr-4 text-gray-500">{new Date(item.updatedAt).toLocaleDateString(DATE_LOCALE[lang])}</td>
                <td className="py-3">
                    <FileDeleteButton
                        fileId={isDirectory ? undefined : item.id}
                        folderPath={isDirectory ? item.path : undefined}
                        channelId={channelId}
                        labels={{
                            delete: isDirectory ? labels.deleteFolder : labels.deleteFile,
                            confirm: isDirectory ? labels.deleteFolderConfirm : labels.deleteFileConfirm,
                        }}
                    />
                </td>
            </tr>
            {expanded && (
                loading ? (
                    <tr>
                        <td colSpan={colSpan} className="py-2 text-gray-400 text-xs" style={{ paddingLeft: (depth + 1) * 20 + 24 }}>…</td>
                    </tr>
                ) : children && children.length === 0 ? (
                    <tr>
                        <td colSpan={colSpan} className="py-2 text-gray-400 text-xs" style={{ paddingLeft: (depth + 1) * 20 + 24 }}>
                            {labels.noContentInDirectory}
                        </td>
                    </tr>
                ) : (
                    <>
                    {children?.map((child) => (
                        <TreeRow
                            key={child.id}
                            lang={lang}
                            item={child}
                            depth={depth + 1}
                            labels={labels}
                            spaceHref={spaceHref}
                            channelId={channelId}
                            selectable={selectable}
                            selectedIds={selectedIds}
                            onToggleFile={onToggleFile}
                            registerFile={registerFile}
                        />
                    ))}
                    {hasMore && (
                        <tr>
                            <td colSpan={colSpan} className="py-2 text-xs" style={{ paddingLeft: (depth + 1) * 20 + 24 }}>
                                <Link href={`${spaceHref}?path=${encodeURIComponent(item.path)}`} className="text-blue-600 hover:underline">
                                    {labels.viewMore ?? "View more"}
                                </Link>
                            </td>
                        </tr>
                    )}
                    </>
                )
            )}
        </>
    );
}
