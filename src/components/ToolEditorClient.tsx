"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ToolEditorClient({
    toolId,
    defaultTitle,
    defaultIntro,
    defaultUrl,
    labels,
}: {
    toolId?: string;
    defaultTitle: string;
    defaultIntro: string;
    defaultUrl: string;
    labels: {
        toolTitle: string;
        toolIntro: string;
        toolUrl: string;
        save: string;
        cancel: string;
        invalidTool: string;
        saveFailed: string;
        deleteTool: string;
        deleteToolConfirm: string;
    };
}) {
    const router = useRouter();
    const [title, setTitle] = useState(defaultTitle);
    const [intro, setIntro] = useState(defaultIntro);
    const [url, setUrl] = useState(defaultUrl);
    const [error, setError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setSaving(true);
        setError(null);
        try {
            const res = await fetch(toolId ? `/console/api/tools/${toolId}` : "/console/api/tools", {
                method: toolId ? "PATCH" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title, intro, url }),
            });
            if (res.status === 400) {
                setError(labels.invalidTool);
                return;
            }
            if (!res.ok) {
                setError(labels.saveFailed);
                return;
            }
            router.push("/console/tools");
            router.refresh();
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete() {
        if (!toolId || !window.confirm(labels.deleteToolConfirm)) return;
        setDeleting(true);
        setError(null);
        try {
            const res = await fetch(`/console/api/tools/${toolId}`, { method: "DELETE" });
            if (!res.ok) {
                setError(labels.saveFailed);
                return;
            }
            router.push("/console/tools");
            router.refresh();
        } finally {
            setDeleting(false);
        }
    }

    return (
        <form className="space-y-6" onSubmit={handleSubmit}>
            {toolId && (
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">ID</label>
                    <input value={toolId} readOnly className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm bg-gray-50 text-gray-500" />
                </div>
            )}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{labels.toolTitle}</label>
                <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{labels.toolIntro}</label>
                <textarea
                    value={intro}
                    onChange={(e) => setIntro(e.target.value)}
                    required
                    rows={6}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{labels.toolUrl}</label>
                <input
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    required
                    placeholder="https://"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <div className="flex gap-3">
                <button type="submit" disabled={saving || deleting} className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md disabled:opacity-50">
                    {labels.save}
                </button>
                <a href="/console/tools" className="px-4 py-2 border border-gray-300 text-sm rounded-md">{labels.cancel}</a>
                {toolId && (
                    <button
                        type="button"
                        onClick={handleDelete}
                        disabled={saving || deleting}
                        className="px-4 py-2 border border-red-300 text-red-600 text-sm rounded-md disabled:opacity-50"
                    >
                        {labels.deleteTool}
                    </button>
                )}
            </div>
        </form>
    );
}
