"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { joinPath } from "@/lib/file-path";

export default function NewUrlFileForm({
    path,
    channelId,
    channels,
    backHref,
    labels,
}: {
    path: string;
    channelId: string;
    channels: { id: string; name: string }[];
    backHref: string;
    labels: {
        fileName: string;
        fileUrl: string;
        fileMime: string;
        fileSize: string;
        noteChannel: string;
        noChannel: string;
        save: string;
        cancel: string;
        nameConflict: string;
        invalidUrl: string;
        saveFailed: string;
    };
}) {
    const router = useRouter();
    const [keyName, setKeyName] = useState("");
    const [sourceUrl, setSourceUrl] = useState("");
    const [mimeType, setMimeType] = useState("");
    const [size, setSize] = useState("0");
    const [selectedChannel, setSelectedChannel] = useState(channelId);
    const [error, setError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setSaving(true);
        setError(null);
        try {
            const res = await fetch("/console/api/files/from-url", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    key: joinPath(path, keyName.trim()),
                    channelId: selectedChannel || null,
                    sourceUrl,
                    mimeType,
                    size,
                }),
            });
            if (res.status === 409) {
                setError(labels.nameConflict);
                return;
            }
            if (res.status === 400) {
                const data = (await res.json().catch(() => ({}))) as { error?: string };
                setError(data.error === "invalid_url" ? labels.invalidUrl : labels.saveFailed);
                return;
            }
            if (!res.ok) {
                setError(labels.saveFailed);
                return;
            }
            router.push(backHref);
            router.refresh();
        } finally {
            setSaving(false);
        }
    }

    return (
        <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{labels.fileName}</label>
                <input value={keyName} onChange={(e) => setKeyName(e.target.value)} required placeholder="icon.svg" className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm" />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{labels.fileUrl}</label>
                <input value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} required placeholder="https://files.example.huable.xyz/icon.svg" className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm" />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{labels.fileMime}</label>
                <input value={mimeType} onChange={(e) => setMimeType(e.target.value)} placeholder="image/svg+xml" className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm" />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{labels.fileSize}</label>
                <input value={size} onChange={(e) => setSize(e.target.value)} inputMode="numeric" className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm" />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{labels.noteChannel}</label>
                <select value={selectedChannel} onChange={(e) => setSelectedChannel(e.target.value)} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm">
                    <option value="">{labels.noChannel}</option>
                    {channels.map((channel) => (
                        <option key={channel.id} value={channel.id}>{channel.name}</option>
                    ))}
                </select>
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <div className="flex gap-3">
                <button type="submit" disabled={saving} className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md disabled:opacity-50">
                    {labels.save}
                </button>
                <a href={backHref} className="px-4 py-2 border border-gray-300 text-sm rounded-md">{labels.cancel}</a>
            </div>
        </form>
    );
}
