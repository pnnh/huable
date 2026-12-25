"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Attachment = {
    id: string;
    fileId: string;
    filename: string;
    mimeType: string;
};

export default function FileAttachmentPanel({
    fileId,
    labels,
}: {
    fileId: string;
    labels: { deleteAttachmentConfirm: string; attachments: string; uploadAttachment: string; preview: string };
}) {
    const [attachments, setAttachments] = useState<Attachment[]>([]);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const fetchAttachments = useCallback(async () => {
        const res = await fetch(`/console/api/files/${fileId}/attachments`);
        if (res.ok) setAttachments(await res.json());
    }, [fileId]);

    useEffect(() => {
        fetchAttachments();
    }, [fetchAttachments]);

    async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploading(true);
        setError(null);
        try {
            const fd = new FormData();
            fd.append("file", file);
            const res = await fetch(`/console/api/files/${fileId}/attachments`, { method: "POST", body: fd });
            if (res.status === 409) {
                setError("filename_conflict");
                return;
            }
            if (!res.ok) {
                setError("upload_failed");
                return;
            }
            await fetchAttachments();
        } finally {
            setUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = "";
        }
    }

    async function handleDelete(filename: string) {
        if (!window.confirm(labels.deleteAttachmentConfirm)) return;
        const res = await fetch(`/console/api/files/${fileId}/attachments/${encodeURIComponent(filename)}`, { method: "DELETE" });
        if (res.ok) await fetchAttachments();
    }

    return (
        <div className="border border-gray-200 rounded-md p-4 space-y-3">
            <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">{labels.attachments}</span>
                <label className={`cursor-pointer px-3 py-1 text-xs font-medium rounded border ${uploading ? "opacity-50" : "border-gray-300 hover:bg-gray-50"}`}>
                    {labels.uploadAttachment}
                    <input ref={fileInputRef} type="file" className="sr-only" disabled={uploading} onChange={handleUpload} />
                </label>
            </div>
            {error && <p className="text-xs text-red-600">{error}</p>}
            {attachments.length === 0 ? (
                <p className="text-xs text-gray-400">—</p>
            ) : (
                <ul className="space-y-1">
                    {attachments.map((item) => (
                        <li key={item.id} className="flex items-center gap-2 text-xs">
                            <span className="flex-1 truncate">{item.filename}</span>
                            <a
                                href={`/console/files/${fileId}/preview/attachments/${encodeURIComponent(item.filename)}`}
                                className="text-blue-600 hover:underline"
                            >
                                {labels.preview}
                            </a>
                            <button type="button" onClick={() => handleDelete(item.filename)} className="px-2 py-0.5 rounded border border-red-200 text-red-600">
                                Delete
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
