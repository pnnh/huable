import Link from "next/link";
import { FaRegFileAlt, FaRegFolder } from "react-icons/fa";
import type { TreeEntry } from "@/lib/file-store";

export default function PublicFilesTree({
    lang,
    channelId,
    path,
    items,
    emptyLabel,
}: {
    lang: string;
    channelId: string;
    path: string;
    items: TreeEntry[];
    emptyLabel: string;
}) {
    const parent = path.includes("/") ? path.slice(0, path.lastIndexOf("/")) : "";
    const channelHref = `/${lang}/channels/${channelId}`;

    return (
        <div>
            {path && (
                <p className="mb-4 text-sm text-gray-500">
                    <Link href={parent ? `${channelHref}?path=${encodeURIComponent(parent)}` : channelHref} className="text-blue-600 hover:underline">
                        ← {parent || "/"}
                    </Link>
                    <span className="mx-2">/</span>
                    <span>{path}</span>
                </p>
            )}
            {items.length === 0 ? (
                <p className="text-gray-500">{emptyLabel}</p>
            ) : (
                <ul className="space-y-2">
                    {items.map((item) => (
                        <li key={item.id} className="flex items-center gap-2">
                            {item.kind === "directory" ? (
                                <FaRegFolder className="text-gray-400" size={14} />
                            ) : (
                                <FaRegFileAlt className="text-gray-400" size={14} />
                            )}
                            <Link
                                href={
                                    item.kind === "directory"
                                        ? `${channelHref}?path=${encodeURIComponent(item.path)}`
                                        : `/${lang}/files/${item.id}`
                                }
                                className="text-blue-600 hover:underline font-medium"
                            >
                                {item.title}
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
