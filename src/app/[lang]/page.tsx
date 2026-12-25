import { notFound } from "next/navigation";
import { isValidLang } from "@/lib/language";
import type { LangKey } from "@/lib/language";
import { getDb } from "@/db/index";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ChannelSearch from "@/components/ChannelSearch";
import { t } from "@/lib/i18n";
import { basename, parentPath } from "@/lib/file-path";
import { listHomeRootPage, searchFilesPage } from "@/lib/directory-query";
import { clampSearchQuery, PAGE_SIZE, parsePage } from "@/lib/pagination";
import Link from "next/link";
import { Suspense } from "react";

export const dynamic = "force-dynamic";

type Props = {
    params: Promise<{ lang: string }>;
    searchParams: Promise<{ page?: string; q?: string }>;
};

function pageHref(lang: LangKey, query: string, page: number) {
    return `/${lang}?${new URLSearchParams({ ...(query ? { q: query } : {}), page: String(page) }).toString()}`;
}

export default async function HomePage({ params, searchParams }: Props) {
    const { lang } = await params;
    if (!isValidLang(lang)) notFound();
    const l = lang as LangKey;

    const sp = await searchParams;
    const query = clampSearchQuery(sp.q ?? "");
    const page = parsePage(sp.page);
    const db = getDb();

    if (query) {
        const result = await searchFilesPage(db, query, page, { publicOnly: true });
        const totalPages = Math.max(1, Math.ceil(result.total / PAGE_SIZE));
        const currentPage = Math.min(page, totalPages);
        const pageNotes = currentPage === page ? result.rows : (await searchFilesPage(db, query, currentPage, { publicOnly: true })).rows;

        return (
            <>
                <SiteHeader lang={l} />
                <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
                        <h1 className="text-3xl font-bold text-gray-900">{t(l, "siteName")}</h1>
                        <Suspense>
                            <ChannelSearch
                                placeholder={t(l, "searchFiles")}
                                defaultValue={query}
                            />
                        </Suspense>
                    </div>
                    {pageNotes.length === 0 ? (
                        <p className="text-gray-500">{t(l, "noFilesFound")}</p>
                    ) : (
                        <ul className="space-y-6">
                            {pageNotes.map(({ file, channel }) => {
                                const prefix = parentPath(file.key);
                                return (
                                    <li key={file.id} className="border-b border-gray-100 pb-6">
                                        <Link
                                            href={`/${l}/files/${file.id}`}
                                            className="text-xl font-semibold text-blue-700 hover:underline"
                                        >
                                            {basename(file.key)}
                                        </Link>
                                        <div className="mt-1 text-sm text-gray-500">
                                            {channel && (
                                                <Link href={`/${l}/channels/${channel.id}`} className="hover:underline">
                                                    {channel.name}
                                                </Link>
                                            )}
                                            {prefix && channel && (
                                                <>
                                                    <span className="mx-2">·</span>
                                                    <Link
                                                        href={`/${l}/channels/${channel.id}?path=${encodeURIComponent(prefix)}`}
                                                        className="hover:underline"
                                                    >
                                                        {prefix}
                                                    </Link>
                                                </>
                                            )}
                                            <span className="mx-2">·</span>
                                            <time>{new Date(file.updatedAt).toLocaleDateString()}</time>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                    {totalPages > 1 && (
                        <div className="mt-10 flex items-center justify-between text-sm text-gray-500">
                            {currentPage > 1 ? (
                                <Link
                                    href={pageHref(l, query, currentPage - 1)}
                                    className="px-3 py-1 rounded border border-gray-300 hover:bg-gray-50"
                                >
                                    ← Prev
                                </Link>
                            ) : <span />}
                            <span>{currentPage} / {totalPages}</span>
                            {currentPage < totalPages ? (
                                <Link
                                    href={pageHref(l, query, currentPage + 1)}
                                    className="px-3 py-1 rounded border border-gray-300 hover:bg-gray-50"
                                >
                                    Next →
                                </Link>
                            ) : <span />}
                        </div>
                    )}
                </main>
                <SiteFooter lang={l} />
            </>
        );
    }

    const roots = await listHomeRootPage(db, page);
    const totalPages = Math.max(1, Math.ceil(roots.total / PAGE_SIZE));
    const currentPage = Math.min(page, totalPages);
    const pageItems = currentPage === page ? roots.items : (await listHomeRootPage(db, currentPage)).items;

    return (
        <>
            <SiteHeader lang={l} />
            <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">{t(l, "siteName")}</h1>
                    <Suspense>
                        <ChannelSearch
                            placeholder={t(l, "searchFiles")}
                            defaultValue={query}
                        />
                    </Suspense>
                </div>
                {pageItems.length === 0 ? (
                    <p className="text-gray-500">{t(l, "noPublishedFiles")}</p>
                ) : (
                    <ul className="space-y-6">
                        {pageItems.map((item) => (
                            <li key={`${item.channelId}:${item.id}`} className="border-b border-gray-100 pb-6">
                                <Link
                                    href={
                                        item.kind === "directory"
                                            ? `/${l}/channels/${item.channelId}?path=${encodeURIComponent(item.path)}`
                                            : `/${l}/files/${item.id}`
                                    }
                                    className="text-xl font-semibold text-blue-700 hover:underline"
                                >
                                    {item.title}
                                </Link>
                                <div className="mt-1 text-sm text-gray-500">
                                    <Link href={`/${l}/channels/${item.channelId}`} className="hover:underline">
                                        {item.channelName}
                                    </Link>
                                    {item.kind === "file" && (
                                        <>
                                            <span className="mx-2">·</span>
                                            <time>{new Date(item.updatedAt).toLocaleDateString()}</time>
                                        </>
                                    )}
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
                {totalPages > 1 && (
                    <div className="mt-10 flex items-center justify-between text-sm text-gray-500">
                        {currentPage > 1 ? (
                            <Link
                                href={pageHref(l, query, currentPage - 1)}
                                className="px-3 py-1 rounded border border-gray-300 hover:bg-gray-50"
                            >
                                ← Prev
                            </Link>
                        ) : <span />}
                        <span>{currentPage} / {totalPages}</span>
                        {currentPage < totalPages ? (
                            <Link
                                href={pageHref(l, query, currentPage + 1)}
                                className="px-3 py-1 rounded border border-gray-300 hover:bg-gray-50"
                            >
                                Next →
                            </Link>
                        ) : <span />}
                    </div>
                )}
            </main>
            <SiteFooter lang={l} />
        </>
    );
}
