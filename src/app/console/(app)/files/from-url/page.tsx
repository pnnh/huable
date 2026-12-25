import { eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db/index";
import { channels } from "@/db/schema";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import NewUrlFileForm from "@/components/NewUrlFileForm";
import { t } from "@/lib/i18n";
import { getConsoleLang } from "@/lib/console-lang";
import { normalizePath } from "@/lib/file-path";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ path?: string; channelId?: string }> };

export default async function NewUrlFilePage({ searchParams }: Props) {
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
                <h1 className="text-2xl font-bold text-gray-900 mb-8">{t(l, "addFromUrl")}</h1>
                <NewUrlFileForm
                    path={path}
                    channelId={channelId}
                    channels={userChannels.map((channel) => ({ id: channel.id, name: channel.name }))}
                    backHref={backHref}
                    labels={{
                        fileName: t(l, "fileName"),
                        fileUrl: t(l, "fileUrl"),
                        fileMime: t(l, "fileMime"),
                        fileSize: t(l, "fileSize"),
                        noteChannel: t(l, "noteChannel"),
                        noChannel: t(l, "noChannel"),
                        save: t(l, "save"),
                        cancel: t(l, "cancel"),
                        nameConflict: t(l, "nameConflict"),
                        invalidUrl: t(l, "invalidUrl"),
                        saveFailed: t(l, "saveFailed"),
                    }}
                />
            </main>
            <SiteFooter lang={l} />
        </>
    );
}
