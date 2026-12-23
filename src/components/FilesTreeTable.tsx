"use client";

import { useEffect, useState } from "react";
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
}: {
    lang: LangKey;
    items: FileTreeItem[];
    labels: Labels;
    spaceHref: string;
    channelId: string | null;
}) {
    return (
        <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
                <thead className="text-xs text-gray-500 uppercase border-b border-gray-200">
                    <tr>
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
}: {
    lang: LangKey;
    item: FileTreeItem;
    depth: number;
    labels: Labels;
    spaceHref: string;
    channelId: string | null;
}) {
    const [expanded, setExpanded] = useState(false);
    const [children, setChildren] = useState<FileTreeItem[] | null>(null);
    const [loading, setLoading] = useState(false);
    const isDirectory = item.kind === "directory";

    async function toggleExpand() {
        const next = !expanded;
        setExpanded(next);
        if (next && children === null) {
            setLoading(true);
            try {
                const params = new URLSearchParams({ path: item.path });
                if (channelId) params.set("channelId", channelId);
                const res = await fetch(`/console/api/files/children?${params.toString()}`);
                setChildren((await res.json()) as FileTreeItem[]);
            } finally {
                setLoading(false);
            }
        }
    }

    const href = isDirectory
        ? `${spaceHref}?path=${encodeURIComponent(item.path)}`
        : `/console/files/${item.id}`;

    return (
        <>
            <tr>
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
                        <td colSpan={4} className="py-2 text-gray-400 text-xs" style={{ paddingLeft: (depth + 1) * 20 + 24 }}>…</td>
                    </tr>
                ) : children && children.length === 0 ? (
                    <tr>
                        <td colSpan={4} className="py-2 text-gray-400 text-xs" style={{ paddingLeft: (depth + 1) * 20 + 24 }}>
                            {labels.noContentInDirectory}
                        </td>
                    </tr>
                ) : (
                    children?.map((child) => (
                        <TreeRow
                            key={child.id}
                            lang={lang}
                            item={child}
                            depth={depth + 1}
                            labels={labels}
                            spaceHref={spaceHref}
                            channelId={channelId}
                        />
                    ))
                )
            )}
        </>
    );
}
