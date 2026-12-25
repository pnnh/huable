"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function FileEditorClient({
    fileId,
    defaultKey,
    defaultBody,
    defaultChannelId,
    defaultSourceUrl = "",
    defaultMimeType = "",
    defaultSize = 0,
    editable,
    channels,
    backHref,
    labels,
    toolbarExtra,
}: {
    fileId: string;
    defaultKey: string;
    defaultBody: string;
    defaultChannelId: string;
    defaultSourceUrl?: string;
    defaultMimeType?: string;
    defaultSize?: number;
    editable: boolean;
    channels: { id: string; name: string }[];
    backHref: string;
    labels: {
        fileName: string;
        noteBody: string;
        noteChannel: string;
        noChannel: string;
        save: string;
        cancel: string;
        nameConflict: string;
        fileUrl?: string;
        fileMime?: string;
        fileSize?: string;
        invalidUrl?: string;
    };
    toolbarExtra?: React.ReactNode;
}) {
    const router = useRouter();
    const [key, setKey] = useState(defaultKey);
    const [body, setBody] = useState(defaultBody);
    const [channelId, setChannelId] = useState(defaultChannelId);
    const [sourceUrl, setSourceUrl] = useState(defaultSourceUrl);
    const [mimeType, setMimeType] = useState(defaultMimeType);
    const [size, setSize] = useState(String(defaultSize));
    const [error, setError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const isUrlFile = Boolean(defaultSourceUrl);

    async function handleSave() {
        setSaving(true);
        setError(null);
        try {
            const res = await fetch(`/console/api/files/${fileId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    key,
                    channelId: channelId || null,
                    body: editable ? body : undefined,
                    ...(isUrlFile ? { sourceUrl, mimeType, size } : {}),
                }),
            });
            if (res.status === 409) {
                setError(labels.nameConflict);
                return;
            }
            if (res.status === 400) {
                const data = (await res.json().catch(() => ({}))) as { error?: string };
                setError(data.error === "invalid_url" ? (labels.invalidUrl ?? labels.nameConflict) : labels.nameConflict);
                return;
            }
            if (!res.ok) {
                setError(labels.nameConflict);
                return;
            }
            router.push(backHref);
            router.refresh();
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="space-y-6">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{labels.fileName}</label>
                <input value={key} onChange={(e) => setKey(e.target.value)} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm" />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{labels.noteChannel}</label>
                <select value={channelId} onChange={(e) => setChannelId(e.target.value)} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm">
                    <option value="">{labels.noChannel}</option>
                    {channels.map((channel) => (
                        <option key={channel.id} value={channel.id}>{channel.name}</option>
                    ))}
                </select>
            </div>
            {isUrlFile && (
                <>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{labels.fileUrl}</label>
                        <input value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{labels.fileMime}</label>
                        <input value={mimeType} onChange={(e) => setMimeType(e.target.value)} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{labels.fileSize}</label>
                        <input value={size} onChange={(e) => setSize(e.target.value)} inputMode="numeric" className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm" />
                    </div>
                </>
            )}
            {editable && (
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{labels.noteBody}</label>
                    <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={16} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm font-mono" />
                </div>
            )}
            {error && <p className="text-sm text-red-600">{error}</p>}
            <div className="flex gap-3">
                <button type="button" onClick={handleSave} disabled={saving} className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md disabled:opacity-50">
                    {labels.save}
                </button>
                <a href={backHref} className="px-4 py-2 border border-gray-300 text-sm rounded-md">{labels.cancel}</a>
                {toolbarExtra}
            </div>
        </div>
    );
}
