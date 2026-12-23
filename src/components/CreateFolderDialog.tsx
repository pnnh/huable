"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CreateFolderDialog({
    channelId,
    path,
    labels,
}: {
    channelId: string | null;
    path: string;
    labels: {
        newDirectory: string;
        directoryName: string;
        directoryNameRequired: string;
        nameConflict: string;
        save: string;
        cancel: string;
    };
}) {
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const [name, setName] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);

    async function handleConfirm() {
        const title = name.trim();
        if (!title) {
            setError(labels.directoryNameRequired);
            return;
        }
        setSaving(true);
        setError(null);
        try {
            const res = await fetch("/console/api/files/folders", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name: title, channelId, path }),
            });
            if (res.status === 409) {
                setError(labels.nameConflict);
                return;
            }
            if (!res.ok) {
                setError(labels.directoryNameRequired);
                return;
            }
            setOpen(false);
            router.refresh();
        } finally {
            setSaving(false);
        }
    }

    return (
        <>
            <button
                type="button"
                onClick={() => { setName(""); setError(null); setOpen(true); }}
                className="inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-md hover:bg-gray-50"
            >
                {labels.newDirectory}
            </button>
            {open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
                    <div className="bg-white rounded-lg shadow-lg w-full max-w-sm p-6">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">{labels.newDirectory}</h2>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                            autoFocus
                        />
                        {error && <p className="text-sm text-red-600 mt-2">{error}</p>}
                        <div className="flex justify-end gap-3 mt-6">
                            <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 border border-gray-300 text-sm rounded-md">
                                {labels.cancel}
                            </button>
                            <button type="button" onClick={handleConfirm} disabled={saving} className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md disabled:opacity-50">
                                {saving ? "…" : labels.save}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
