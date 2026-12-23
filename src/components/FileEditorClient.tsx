"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function FileEditorClient({
    fileId,
    defaultKey,
    defaultBody,
    defaultChannelId,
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
    };
    toolbarExtra?: React.ReactNode;
}) {
    const router = useRouter();
    const [key, setKey] = useState(defaultKey);
    const [body, setBody] = useState(defaultBody);
    const [channelId, setChannelId] = useState(defaultChannelId);
    const [error, setError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);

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
                }),
            });
            if (res.status === 409) {
                setError(labels.nameConflict);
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
