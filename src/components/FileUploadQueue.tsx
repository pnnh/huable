"use client";

import { useEffect, useRef, useState } from "react";
import { MAX_CONCURRENT_UPLOADS, MAX_FILE_SIZE_BYTES, MAX_QUEUE_SIZE } from "@/lib/file-limits";

type QueueStatus = "pending" | "uploading" | "success" | "failed";

type UploadQueueItem = {
    id: string;
    file: File;
    name: string;
    status: QueueStatus;
    errorMessage: string | null;
};

export default function FileUploadQueue({
    channelId,
    path,
    labels,
}: {
    channelId: string | null;
    path: string;
    labels: {
        selectFiles: string;
        startUpload: string;
        removeFile: string;
        queueFull: string;
        fileTooLarge: string;
        nameConflict: string;
        uploadFailedGeneric: string;
        uploadStatusPending: string;
        uploadStatusUploading: string;
        uploadStatusSuccess: string;
        uploadStatusFailed: string;
    };
}) {
    const [items, setItems] = useState<UploadQueueItem[]>([]);
    const [notice, setNotice] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);
    const itemsRef = useRef<UploadQueueItem[]>([]);
    const maxMb = String(MAX_FILE_SIZE_BYTES / (1024 * 1024));

    useEffect(() => {
        itemsRef.current = items;
    }, [items]);

    function handleFilesSelected(e: React.ChangeEvent<HTMLInputElement>) {
        const selected = Array.from(e.target.files ?? []);
        e.target.value = "";
        const available = MAX_QUEUE_SIZE - items.length;
        const accepted: UploadQueueItem[] = [];
        for (const file of selected) {
            if (accepted.length >= available) {
                setNotice(labels.queueFull.replace("{max}", String(MAX_QUEUE_SIZE)));
                break;
            }
            if (file.size > MAX_FILE_SIZE_BYTES) {
                setNotice(labels.fileTooLarge.replace("{max}", maxMb));
                continue;
            }
            accepted.push({ id: crypto.randomUUID(), file, name: file.name, status: "pending", errorMessage: null });
        }
        if (accepted.length) setItems((prev) => [...prev, ...accepted]);
    }

    async function uploadItem(item: UploadQueueItem) {
        setItems((prev) => prev.map((row) => (row.id === item.id ? { ...row, status: "uploading" } : row)));
        const fd = new FormData();
        fd.append("file", item.file);
        fd.append("path", path);
        if (channelId) fd.append("channelId", channelId);
        const res = await fetch("/console/api/files/upload", { method: "POST", body: fd });
        if (res.ok) {
            setItems((prev) => prev.map((row) => (row.id === item.id ? { ...row, status: "success" } : row)));
            return;
        }
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        const message = data.error === "key_conflict"
            ? labels.nameConflict
            : data.error === "file_too_large"
                ? labels.fileTooLarge.replace("{max}", maxMb)
                : labels.uploadFailedGeneric;
        setItems((prev) => prev.map((row) => (row.id === item.id ? { ...row, status: "failed", errorMessage: message } : row)));
    }

    async function startUpload() {
        const pending = items.filter((item) => item.status === "pending");
        if (!pending.length) return;
        setUploading(true);
        let cursor = 0;
        async function worker() {
            while (cursor < pending.length) {
                const item = pending[cursor];
                cursor += 1;
                await uploadItem(item);
            }
        }
        await Promise.all(Array.from({ length: Math.min(MAX_CONCURRENT_UPLOADS, pending.length) }, () => worker()));
        setUploading(false);
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-3">
                <label className="cursor-pointer inline-flex items-center px-4 py-2 border border-gray-300 text-sm rounded-md">
                    {labels.selectFiles}
                    <input type="file" multiple className="sr-only" onChange={handleFilesSelected} />
                </label>
                <button type="button" onClick={startUpload} disabled={uploading} className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md disabled:opacity-50">
                    {labels.startUpload}
                </button>
            </div>
            {notice && <p className="text-sm text-amber-600">{notice}</p>}
            <ul className="space-y-2">
                {items.map((item) => (
                    <li key={item.id} className="flex items-center gap-3 text-sm">
                        <span className="flex-1 truncate">{item.name}</span>
                        <span title={item.errorMessage ?? undefined}>{item.status}</span>
                        {item.status === "pending" && (
                            <button type="button" onClick={() => setItems((prev) => prev.filter((row) => row.id !== item.id))} className="text-xs border px-2 py-0.5 rounded">
                                {labels.removeFile}
                            </button>
                        )}
                    </li>
                ))}
            </ul>
        </div>
    );
}
