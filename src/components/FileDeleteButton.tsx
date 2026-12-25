"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function FileDeleteButton({
    fileId,
    folderPath,
    channelId,
    redirectTo,
    labels,
}: {
    fileId?: string;
    folderPath?: string;
    channelId: string | null;
    redirectTo?: string;
    labels: { delete: string; confirm: string };
}) {
    const router = useRouter();
    const [deleting, setDeleting] = useState(false);

    async function handleDelete() {
        if (!window.confirm(labels.confirm)) return;
        setDeleting(true);
        try {
            const res = folderPath
                ? await fetch(
                    `/console/api/files/folders?${new URLSearchParams({
                        path: folderPath,
                        ...(channelId ? { channelId } : {}),
                    }).toString()}`,
                    { method: "DELETE" },
                )
                : await fetch(`/console/api/files/${fileId}`, { method: "DELETE" });
            if (res.ok) {
                if (redirectTo) router.push(redirectTo);
                router.refresh();
            } else {
                window.alert(labels.confirm);
            }
        } finally {
            setDeleting(false);
        }
    }

    return (
        <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="px-2 py-0.5 text-xs rounded border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-50"
        >
            {deleting ? "…" : labels.delete}
        </button>
    );
}
