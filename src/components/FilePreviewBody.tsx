import MarkdownContent from "@/components/MarkdownContent";
import { canRenderImage } from "@/lib/file-limits";
import { isMarkdownKey, isNoteKey } from "@/lib/file-path";

export default function FilePreviewBody({
    name,
    mimeType,
    text,
    src,
    downloadHref,
    downloadLabel,
    approved = true,
    downloadOnly = false,
}: {
    name: string;
    mimeType: string;
    text: string;
    src: string;
    downloadHref: string;
    downloadLabel: string;
    approved?: boolean;
    downloadOnly?: boolean;
}) {
    if (!downloadOnly && isMarkdownKey(name)) {
        return <MarkdownContent content={text} />;
    }
    if (!downloadOnly && isNoteKey(name)) {
        return <pre className="whitespace-pre-wrap text-sm text-gray-800">{text}</pre>;
    }
    if (!downloadOnly && canRenderImage(name, mimeType, approved)) {
        return (
            <div className="space-y-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={name} className="max-w-full" />
                <a href={downloadHref} className="text-blue-600 hover:underline">
                    {downloadLabel}
                </a>
            </div>
        );
    }
    return (
        <a
            href={downloadHref}
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700"
        >
            {downloadLabel}
        </a>
    );
}
