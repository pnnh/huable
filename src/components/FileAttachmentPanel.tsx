"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Attachment = {
    id: string;
    fileId: string;
    filename: string;
    mimeType: string;
    size: number;
    sourceUrl: string | null;
};

export default function FileAttachmentPanel({
    fileId,
    labels,
}: {
    fileId: string;
    labels: {
        deleteAttachmentConfirm: string;
        attachments: string;
        uploadAttachment: string;
        preview: string;
        addFromUrl: string;
        fileUrl: string;
        fileMime: string;
        fileSize: string;
        invalidUrl: string;
        save: string;
    };
}) {
    const [attachments, setAttachments] = useState<Attachment[]>([]);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [filename, setFilename] = useState("");
    const [sourceUrl, setSourceUrl] = useState("");
    const [mimeType, setMimeType] = useState("");
    const [size, setSize] = useState("0");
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

    async function handleAddUrl(e: React.FormEvent) {
        e.preventDefault();
        setError(null);
        const res = await fetch(`/console/api/files/${fileId}/attachments`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ filename, sourceUrl, mimeType, size }),
        });
        if (res.status === 400) {
            setError(labels.invalidUrl);
            return;
        }
        if (!res.ok) {
            setError("upload_failed");
            return;
        }
        setFilename("");
        setSourceUrl("");
        setMimeType("");
        setSize("0");
        await fetchAttachments();
    }

    async function handleSaveUrl(item: Attachment, nextUrl: string, nextMime: string, nextSize: string) {
        const res = await fetch(`/console/api/files/${fileId}/attachments/${encodeURIComponent(item.filename)}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ sourceUrl: nextUrl, mimeType: nextMime, size: nextSize }),
        });
        if (!res.ok) {
            setError(labels.invalidUrl);
            return;
        }
        await fetchAttachments();
    }

    async function handleDelete(name: string) {
        if (!window.confirm(labels.deleteAttachmentConfirm)) return;
        const res = await fetch(`/console/api/files/${fileId}/attachments/${encodeURIComponent(name)}`, { method: "DELETE" });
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
            <form className="grid gap-2 sm:grid-cols-2" onSubmit={handleAddUrl}>
                <input value={filename} onChange={(e) => setFilename(e.target.value)} required placeholder="icon.svg" className="border border-gray-300 rounded-md px-2 py-1 text-xs" />
                <input value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} required placeholder={labels.fileUrl} className="border border-gray-300 rounded-md px-2 py-1 text-xs" />
                <input value={mimeType} onChange={(e) => setMimeType(e.target.value)} placeholder={labels.fileMime} className="border border-gray-300 rounded-md px-2 py-1 text-xs" />
                <div className="flex gap-2">
                    <input value={size} onChange={(e) => setSize(e.target.value)} placeholder={labels.fileSize} className="flex-1 border border-gray-300 rounded-md px-2 py-1 text-xs" />
                    <button type="submit" className="px-2 py-1 text-xs rounded border border-gray-300">{labels.addFromUrl}</button>
                </div>
            </form>
            {error && <p className="text-xs text-red-600">{error}</p>}
            {attachments.length === 0 ? (
                <p className="text-xs text-gray-400">—</p>
            ) : (
                <ul className="space-y-2">
                    {attachments.map((item) => (
                        <li key={item.id} className="space-y-1 text-xs">
                            <div className="flex items-center gap-2">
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
                            </div>
                            {item.sourceUrl && (
                                <AttachmentUrlEditor item={item} labels={labels} onSave={handleSaveUrl} />
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

function AttachmentUrlEditor({
    item,
    labels,
    onSave,
}: {
    item: Attachment;
    labels: { fileUrl: string; fileMime: string; fileSize: string; save: string };
    onSave: (item: Attachment, url: string, mime: string, size: string) => Promise<void>;
}) {
    const [url, setUrl] = useState(item.sourceUrl ?? "");
    const [mime, setMime] = useState(item.mimeType);
    const [size, setSize] = useState(String(item.size));
    return (
        <div className="grid gap-1 sm:grid-cols-4">
            <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder={labels.fileUrl} className="sm:col-span-2 border border-gray-300 rounded-md px-2 py-1" />
            <input value={mime} onChange={(e) => setMime(e.target.value)} placeholder={labels.fileMime} className="border border-gray-300 rounded-md px-2 py-1" />
            <div className="flex gap-1">
                <input value={size} onChange={(e) => setSize(e.target.value)} placeholder={labels.fileSize} className="flex-1 border border-gray-300 rounded-md px-2 py-1" />
                <button type="button" onClick={() => onSave(item, url, mime, size)} className="px-2 py-0.5 rounded border border-gray-300">{labels.save}</button>
            </div>
        </div>
    );
}
