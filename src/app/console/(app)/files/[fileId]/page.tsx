import { and, eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db/index";
import { channels, files } from "@/db/schema";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ApprovalStatusBadge from "@/components/ApprovalStatusBadge";
import FilePublishButton from "@/components/FilePublishButton";
import FileAttachmentPanel from "@/components/FileAttachmentPanel";
import FileEditorClient from "@/components/FileEditorClient";
import FileDeleteButton from "@/components/FileDeleteButton";
import { t } from "@/lib/i18n";
import { getConsoleLang } from "@/lib/console-lang";
import { isNoteKey, parentPath } from "@/lib/file-path";
import { getStorage, mainFileObjectKey } from "@/lib/storage";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ fileId: string }> };

export default async function FileEditorPage({ params }: Props) {
    const { fileId } = await params;
    const l = await getConsoleLang();
    const user = await getCurrentUser();
    const db = getDb();
    const [file] = await db
        .select()
        .from(files)
        .where(and(eq(files.id, fileId), eq(files.userId, user.id)))
        .limit(1);
    if (!file) notFound();

    const userChannels = await db.select().from(channels).where(eq(channels.userId, user.id));
    const parent = parentPath(file.key);
    const backHref = file.channelId
        ? `/console/channels/${file.channelId}/files${parent ? `?path=${encodeURIComponent(parent)}` : ""}`
        : `/console/spaces/private${parent ? `?path=${encodeURIComponent(parent)}` : ""}`;

    let body = "";
    if (isNoteKey(file.key) && !file.sourceUrl) {
        const data = await getStorage().read(mainFileObjectKey(file.id));
        body = data ? new TextDecoder().decode(data) : "";
    }

    return (
        <>
            <SiteHeader lang={l} />
            <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="flex items-center gap-3 mb-8">
                    <h1 className="text-2xl font-bold text-gray-900">{file.key}</h1>
                    <ApprovalStatusBadge
                        status={file.approvalStatus}
                        labels={{
                            statusDraft: t(l, "statusDraft"),
                            statusPending: t(l, "statusPending"),
                            statusApproved: t(l, "statusApproved"),
                            statusRejected: t(l, "statusRejected"),
                        }}
                    />
                    <Link
                        href={`/console/files/${file.id}/preview`}
                        className="text-sm text-blue-600 hover:underline"
                    >
                        {t(l, "preview")}
                    </Link>
                </div>
                <FileEditorClient
                    fileId={file.id}
                    defaultKey={file.key}
                    defaultBody={body}
                    defaultChannelId={file.channelId ?? ""}
                    defaultSourceUrl={file.sourceUrl ?? ""}
                    defaultMimeType={file.mimeType}
                    defaultSize={file.size}
                    editable={isNoteKey(file.key) && !file.sourceUrl}
                    channels={userChannels.map((channel) => ({ id: channel.id, name: channel.name }))}
                    backHref={backHref}
                    labels={{
                        fileName: t(l, "fileName"),
                        noteBody: t(l, "noteBody"),
                        noteChannel: t(l, "noteChannel"),
                        noChannel: t(l, "noChannel"),
                        save: t(l, "save"),
                        cancel: t(l, "cancel"),
                        nameConflict: t(l, "nameConflict"),
                        fileUrl: t(l, "fileUrl"),
                        fileMime: t(l, "fileMime"),
                        fileSize: t(l, "fileSize"),
                        invalidUrl: t(l, "invalidUrl"),
                    }}
                    toolbarExtra={
                        <FilePublishButton
                            fileId={file.id}
                            disabled={!file.channelId}
                            labels={{ publish: t(l, "publish"), publishFailed: t(l, "publishFailed") }}
                        />
                    }
                />
                <div className="mt-6">
                    <FileDeleteButton
                        fileId={file.id}
                        channelId={file.channelId}
                        redirectTo={backHref}
                        labels={{ delete: t(l, "deleteFile"), confirm: t(l, "deleteFileConfirm") }}
                    />
                </div>
                <div className="mt-8">
                    <FileAttachmentPanel
                        fileId={file.id}
                        labels={{
                            deleteAttachmentConfirm: t(l, "deleteAttachmentConfirm"),
                            attachments: t(l, "attachments"),
                            uploadAttachment: t(l, "uploadAttachment"),
                            preview: t(l, "preview"),
                            addFromUrl: t(l, "addFromUrl"),
                            fileUrl: t(l, "fileUrl"),
                            fileMime: t(l, "fileMime"),
                            fileSize: t(l, "fileSize"),
                            invalidUrl: t(l, "invalidUrl"),
                            save: t(l, "save"),
                        }}
                    />
                </div>
            </main>
            <SiteFooter lang={l} />
        </>
    );
}
