import MarkdownContent from "@/components/MarkdownContent";
import { isImageMime } from "@/lib/file-limits";
import { isMarkdownKey, isNoteKey } from "@/lib/file-path";

export default function FilePreviewBody({
    name,
    mimeType,
    text,
    src,
    downloadHref,
    downloadLabel,
}: {
    name: string;
    mimeType: string;
    text: string;
    src: string;
    downloadHref: string;
    downloadLabel: string;
}) {
    if (isMarkdownKey(name)) {
        return <MarkdownContent content={text} />;
    }
    if (isNoteKey(name)) {
        return <pre className="whitespace-pre-wrap text-sm text-gray-800">{text}</pre>;
    }
    if (isImageMime(mimeType)) {
        return (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={src} alt={name} className="max-w-full" />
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
