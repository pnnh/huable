import Link from "next/link";
import FilesTreeTable, { type FileTreeItem } from "@/components/FilesTreeTable";
import CreateFolderDialog from "@/components/CreateFolderDialog";
import type { LangKey } from "@/lib/language";

export default function FileSpaceView({
    lang,
    title,
    items,
    path,
    channelId,
    spaceHref,
    labels,
}: {
    lang: LangKey;
    title: string;
    items: FileTreeItem[];
    path: string;
    channelId: string | null;
    spaceHref: string;
    labels: {
        newDirectory: string;
        directoryName: string;
        directoryNameRequired: string;
        nameConflict: string;
        save: string;
        cancel: string;
        uploadFiles: string;
        newNote: string;
        fileName: string;
        fileStatus: string;
        updated: string;
        statusDraft: string;
        statusPending: string;
        statusApproved: string;
        statusRejected: string;
        noContentInDirectory: string;
        noFilesYet: string;
        back: string;
        deleteFile: string;
        deleteFileConfirm: string;
        deleteFolder: string;
        deleteFolderConfirm: string;
    };
}) {
    const query = new URLSearchParams();
    if (path) query.set("path", path);
    if (channelId) query.set("channelId", channelId);
    const qs = query.toString();
    const uploadHref = `/console/files/upload${qs ? `?${qs}` : ""}`;
    const newHref = `/console/files/new${qs ? `?${qs}` : ""}`;

    return (
        <>
            <div className="flex items-center justify-between mb-8">
                <div>
                    <Link href="/console" className="text-sm text-gray-500 hover:text-gray-700">← {labels.back}</Link>
                    <h1 className="text-2xl font-bold text-gray-900 mt-2">{title}</h1>
                    {path && <p className="text-sm text-gray-500 mt-1">{path}</p>}
                </div>
                <div className="flex items-center gap-3">
                    <CreateFolderDialog
                        channelId={channelId}
                        path={path}
                        labels={{
                            newDirectory: labels.newDirectory,
                            directoryName: labels.directoryName,
                            directoryNameRequired: labels.directoryNameRequired,
                            nameConflict: labels.nameConflict,
                            save: labels.save,
                            cancel: labels.cancel,
                        }}
                    />
                    <Link href={uploadHref} className="inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-md hover:bg-gray-50">
                        {labels.uploadFiles}
                    </Link>
                    <Link href={newHref} className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700">
                        {labels.newNote}
                    </Link>
                </div>
            </div>
            {items.length === 0 ? (
                <p className="text-gray-500">{labels.noFilesYet}</p>
            ) : (
                <FilesTreeTable
                    lang={lang}
                    items={items}
                    spaceHref={spaceHref}
                    channelId={channelId}
                    labels={{
                        fileName: labels.fileName,
                        fileStatus: labels.fileStatus,
                        updated: labels.updated,
                        statusDraft: labels.statusDraft,
                        statusPending: labels.statusPending,
                        statusApproved: labels.statusApproved,
                        statusRejected: labels.statusRejected,
                        noContentInDirectory: labels.noContentInDirectory,
                        deleteFile: labels.deleteFile,
                        deleteFileConfirm: labels.deleteFileConfirm,
                        deleteFolder: labels.deleteFolder,
                        deleteFolderConfirm: labels.deleteFolderConfirm,
                    }}
                />
            )}
        </>
    );
}
