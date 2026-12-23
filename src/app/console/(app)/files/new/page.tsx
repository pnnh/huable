import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db/index";
import { channels } from "@/db/schema";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { t } from "@/lib/i18n";
import { getConsoleLang } from "@/lib/console-lang";
import { normalizePath } from "@/lib/file-path";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ path?: string; channelId?: string }> };

export default async function NewFilePage({ searchParams }: Props) {
    const l = await getConsoleLang();
    const sp = await searchParams;
    const path = normalizePath(sp.path);
    const channelId = sp.channelId || "";
    const user = await getCurrentUser();
    const db = getDb();
    const userChannels = await db.select().from(channels).where(eq(channels.userId, user.id));
    const backHref = channelId
        ? `/console/channels/${channelId}/files${path ? `?path=${encodeURIComponent(path)}` : ""}`
        : `/console/spaces/private${path ? `?path=${encodeURIComponent(path)}` : ""}`;

    return (
        <>
            <SiteHeader lang={l} />
            <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <h1 className="text-2xl font-bold text-gray-900 mb-8">{t(l, "newNote")}</h1>
                <NewFileForm
                    path={path}
                    channelId={channelId}
                    channels={userChannels.map((channel) => ({ id: channel.id, name: channel.name }))}
                    backHref={backHref}
                    labels={{
                        fileName: t(l, "fileName"),
                        noteBody: t(l, "noteBody"),
                        noteChannel: t(l, "noteChannel"),
                        noChannel: t(l, "noChannel"),
                        save: t(l, "save"),
                        cancel: t(l, "cancel"),
                    }}
                />
            </main>
            <SiteFooter lang={l} />
        </>
    );
}

function NewFileForm({
    path,
    channelId,
    channels,
    backHref,
    labels,
}: {
    path: string;
    channelId: string;
    channels: { id: string; name: string }[];
    backHref: string;
    labels: Record<string, string>;
}) {
    return (
        <form
            className="space-y-6"
            action={async (formData) => {
                "use server";
                const { getCurrentUser } = await import("@/lib/auth");
                const { getDb } = await import("@/db/index");
                const { createId, files } = await import("@/db/schema");
                const { detectMimeType } = await import("@/lib/file-limits");
                const { assertValidKey, hasExtension, isNoteKey, spaceKeyFor } = await import("@/lib/file-path");
                const { assertUniqueKey, resolveOwnedChannel } = await import("@/lib/file-store");
                const { getStorage, mainFileObjectKey } = await import("@/lib/storage");

                const user = await getCurrentUser();
                const db = getDb();
                const keyName = String(formData.get("key") ?? "").trim();
                const body = String(formData.get("body") ?? "");
                const selectedChannel = String(formData.get("channelId") ?? "") || null;
                const fullKey = path ? `${path}/${keyName}` : keyName;
                assertValidKey(fullKey);
                if (!hasExtension(fullKey) || !isNoteKey(fullKey)) {
                    throw new Error("invalid_file");
                }
                await resolveOwnedChannel(db, user.id, selectedChannel);
                await assertUniqueKey(db, user.id, selectedChannel, fullKey);
                const id = createId();
                const now = Date.now();
                const data = new TextEncoder().encode(body);
                await getStorage().save(mainFileObjectKey(id), data);
                await db.insert(files).values({
                    id,
                    userId: user.id,
                    channelId: selectedChannel,
                    spaceKey: spaceKeyFor(selectedChannel),
                    key: fullKey,
                    mimeType: detectMimeType(fullKey),
                    size: data.byteLength,
                    body: "",
                    approvalStatus: "draft",
                    createdAt: now,
                    updatedAt: now,
                });
                redirect(backHref);
            }}
        >
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{labels.fileName}</label>
                <input name="key" required placeholder="readme.md" className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm" />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{labels.noteChannel}</label>
                <select name="channelId" defaultValue={channelId} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm">
                    <option value="">{labels.noChannel}</option>
                    {channels.map((channel) => (
                        <option key={channel.id} value={channel.id}>{channel.name}</option>
                    ))}
                </select>
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{labels.noteBody}</label>
                <textarea name="body" rows={16} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm font-mono" />
            </div>
            <div className="flex gap-3">
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md">{labels.save}</button>
                <a href={backHref} className="px-4 py-2 border border-gray-300 text-sm rounded-md">{labels.cancel}</a>
            </div>
        </form>
    );
}
