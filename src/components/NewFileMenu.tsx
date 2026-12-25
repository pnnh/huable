"use client";

import { useState } from "react";
import Link from "next/link";

export default function NewFileMenu({
    newHref,
    urlHref,
    labels,
}: {
    newHref: string;
    urlHref: string;
    labels: { newNote: string; addFromUrl: string };
}) {
    const [open, setOpen] = useState(false);

    return (
        <div className="relative">
            <button
                type="button"
                onClick={() => setOpen((value) => !value)}
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700"
            >
                {labels.newNote}
            </button>
            {open && (
                <div className="absolute right-0 mt-1 w-40 rounded-md border border-gray-200 bg-white shadow-sm z-10">
                    <Link href={newHref} className="block px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">
                        {labels.newNote}
                    </Link>
                    <Link href={urlHref} className="block px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">
                        {labels.addFromUrl}
                    </Link>
                </div>
            )}
        </div>
    );
}
