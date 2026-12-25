import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { isValidLang } from "@/lib/language";
import type { LangKey } from "@/lib/language";
import { getDb } from "@/db/index";
import { channels } from "@/db/schema";
import { FilePathError, normalizePath, basename, parentPath } from "@/lib/file-path";
import { listDirectoryPage, searchFilesPage } from "@/lib/directory-query";
import { clampSearchQuery, PAGE_SIZE, parsePage } from "@/lib/pagination";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import MarkdownContent from "@/components/MarkdownContent";
import PublicFilesTree from "@/components/PublicFilesTree";
import ChannelSearch from "@/components/ChannelSearch";
import { t } from "@/lib/i18n";
import Link from "next/link";
import { Suspense } from "react";

export const dynamic = "force-dynamic";

type Props = {
    params: Promise<{ lang: string; id: string }>;
    searchParams: Promise<{ path?: string; q?: string; page?: string }>;
};

function pageHref(lang: string, channelId: string, path: string, query: string, page: number) {
    const params = new URLSearchParams();
    if (path && !query) params.set("path", path);
    if (query) params.set("q", query);
    if (page > 1) params.set("page", String(page));
    const qs = params.toString();
    return `/${lang}/channels/${channelId}${qs ? `?${qs}` : ""}`;
}

export default async function ChannelPage({ params, searchParams }: Props) {
    const { lang, id } = await params;
    if (!isValidLang(lang)) notFound();
    const l = lang as LangKey;
    const sp = await searchParams;
    const path = normalizePath(sp.path);
    const query = clampSearchQuery(sp.q ?? "");
    const page = parsePage(sp.page);

    const db = getDb();
    const [channel] = await db.select().from(channels).where(eq(channels.id, id)).limit(1);
    if (!channel || channel.approvalStatus !== "approved") notFound();

    let items;
    let searchRows: Awaited<ReturnType<typeof searchFilesPage>>["rows"] = [];
    let total = 0;
    try {
        if (query) {
            const result = await searchFilesPage(db, query, page, { channelId: id, publicOnly: true });
            total = result.total;
            searchRows = result.rows;
        } else {
            const directory = await listDirectoryPage(db, { kind: "public-channel", channelId: id }, path, page);
            total = directory.total;
            items = directory.items;
        }
    } catch (err) {
        if (err instanceof FilePathError) notFound();
        throw err;
    }

    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    const currentPage = Math.min(page, totalPages);
    if (currentPage !== page) {
        if (query) {
            const result = await searchFilesPage(db, query, currentPage, { channelId: id, publicOnly: true });
            searchRows = result.rows;
        } else {
            items = (await listDirectoryPage(db, { kind: "public-channel", channelId: id }, path, currentPage)).items;
        }
    }

    return (
        <>
            <SiteHeader lang={l} />
            <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">{channel.name}</h1>
                {channel.description && (
                    <MarkdownContent content={channel.description} className="mb-8" />
                )}
                <div className="mb-6">
                    <Suspense>
                        <ChannelSearch placeholder={t(l, "searchFiles")} defaultValue={query} />
                    </Suspense>
                </div>
                <h2 className="text-xl font-semibold text-gray-800 mb-4">{t(l, "files")}</h2>
                {query ? (
                    searchRows.length === 0 ? (
                        <p className="text-gray-500">{t(l, "noFilesFound")}</p>
                    ) : (
                        <ul className="space-y-6">
                            {searchRows.map(({ file }) => {
                                const prefix = parentPath(file.key);
                                return (
                                    <li key={file.id} className="border-b border-gray-100 pb-6">
                                        <Link href={`/${l}/files/${file.id}`} className="text-xl font-semibold text-blue-700 hover:underline">
                                            {basename(file.key)}
                                        </Link>
                                        <div className="mt-1 text-sm text-gray-500">
                                            {prefix && (
                                                <>
                                                    <Link
                                                        href={`/${l}/channels/${channel.id}?path=${encodeURIComponent(prefix)}`}
                                                        className="hover:underline"
                                                    >
                                                        {prefix}
                                                    </Link>
                                                    <span className="mx-2">·</span>
                                                </>
                                            )}
                                            <time>{new Date(file.updatedAt).toLocaleDateString()}</time>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    )
                ) : (
                    <PublicFilesTree
                        lang={l}
                        channelId={channel.id}
                        path={path}
                        items={items ?? []}
                        emptyLabel={t(l, "noPublishedFiles")}
                    />
                )}
                {totalPages > 1 && (
                    <div className="mt-10 flex items-center justify-between text-sm text-gray-500">
                        {currentPage > 1 ? (
                            <Link href={pageHref(l, channel.id, path, query, currentPage - 1)} className="px-3 py-1 rounded border border-gray-300 hover:bg-gray-50">
                                {t(l, "prev")}
                            </Link>
                        ) : <span />}
                        <span>{currentPage} / {totalPages}</span>
                        {currentPage < totalPages ? (
                            <Link href={pageHref(l, channel.id, path, query, currentPage + 1)} className="px-3 py-1 rounded border border-gray-300 hover:bg-gray-50">
                                {t(l, "next")}
                            </Link>
                        ) : <span />}
                    </div>
                )}
            </main>
            <SiteFooter lang={l} />
        </>
    );
}
