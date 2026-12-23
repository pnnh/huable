"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function FilePublishButton({
    fileId,
    disabled,
    labels,
}: {
    fileId: string;
    disabled: boolean;
    labels: { publish: string; publishFailed: string };
}) {
    const router = useRouter();
    const [submitting, setSubmitting] = useState(false);

    async function handlePublish() {
        setSubmitting(true);
        try {
            const res = await fetch(`/console/api/files/${fileId}/publish`, { method: "POST" });
            if (!res.ok) {
                window.alert(labels.publishFailed);
                return;
            }
            router.refresh();
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <button
            type="button"
            onClick={handlePublish}
            disabled={disabled || submitting}
            className="px-4 py-2 bg-amber-600 text-white text-sm font-medium rounded-md hover:bg-amber-700 disabled:opacity-50"
        >
            {labels.publish}
        </button>
    );
}
