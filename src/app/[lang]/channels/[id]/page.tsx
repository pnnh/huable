import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { isValidLang } from "@/lib/language";
import type { LangKey } from "@/lib/language";
import { getDb } from "@/db/index";
import { channels, files } from "@/db/schema";
import { FilePathError, isKeepKey, normalizePath } from "@/lib/file-path";
import { listDirectoryEntries } from "@/lib/file-store";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import MarkdownContent from "@/components/MarkdownContent";
import PublicFilesTree from "@/components/PublicFilesTree";
import { t } from "@/lib/i18n";

export const dynamic = "force-dynamic";

type Props = {
    params: Promise<{ lang: string; id: string }>;
    searchParams: Promise<{ path?: string }>;
};

export default async function ChannelPage({ params, searchParams }: Props) {
    const { lang, id } = await params;
    if (!isValidLang(lang)) notFound();
    const l = lang as LangKey;
    const { path: rawPath } = await searchParams;
    const path = normalizePath(rawPath);

    const db = getDb();
    const [channel] = await db.select().from(channels).where(eq(channels.id, id)).limit(1);
    if (!channel || channel.approvalStatus !== "approved") notFound();

    const published = await db
        .select()
        .from(files)
        .where(and(eq(files.channelId, id), eq(files.approvalStatus, "approved")));
    const visibleFiles = published.filter((file) => !isKeepKey(file.key));
    let items;
    try {
        items = listDirectoryEntries(visibleFiles, path);
    } catch (err) {
        if (err instanceof FilePathError) notFound();
        throw err;
    }

    return (
        <>
            <SiteHeader lang={l} />
            <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">{channel.name}</h1>
                {channel.description && (
                    <MarkdownContent content={channel.description} className="mb-8" />
                )}
                <h2 className="text-xl font-semibold text-gray-800 mb-4">{t(l, "files")}</h2>
                <PublicFilesTree
                    lang={l}
                    channelId={channel.id}
                    path={path}
                    items={items}
                    emptyLabel={t(l, "noPublishedFiles")}
                />
            </main>
            <SiteFooter lang={l} />
        </>
    );
}
