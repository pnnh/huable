import { notFound } from "next/navigation";
import { isValidLang } from "@/lib/language";
import type { LangKey } from "@/lib/language";
import { getDb } from "@/db/index";
import { files, channels } from "@/db/schema";
import { eq, and, or, like, desc } from "drizzle-orm";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ChannelSearch from "@/components/ChannelSearch";
import { t } from "@/lib/i18n";
import { basename, isKeepKey, parentPath } from "@/lib/file-path";
import { buildHomeRootItems } from "@/lib/home-feed";
import Link from "next/link";
import { Suspense } from "react";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 12;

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
    const query = sp.q?.trim() ?? "";
    const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);

    const db = getDb();
    const baseCondition = and(eq(files.approvalStatus, "approved"), eq(channels.approvalStatus, "approved"));

    if (query) {
        const condition = and(
            baseCondition,
            or(
                like(files.key, `%${query}%`),
                like(files.body, `%${query}%`),
            ),
        );

        let allIds: { files: typeof files.$inferSelect; channels: typeof channels.$inferSelect }[] = [];
        let pageNotes: typeof allIds = [];
        try {
            allIds = (await db
                .select()
                .from(files)
                .innerJoin(channels, eq(files.channelId, channels.id))
                .where(condition)).filter((row) => !isKeepKey(row.files.key));
        } catch (err) {
            const cause = (err as { cause?: unknown }).cause;
            console.error("[HomePage] DB count query failed", {
                message: (err as Error).message,
                cause: cause instanceof Error
                    ? { message: cause.message, stack: cause.stack, name: cause.name }
                    : cause,
                stack: (err as Error).stack,
            });
            throw err;
        }
        const total = allIds.length;
        const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
        const currentPage = Math.min(page, totalPages);

        try {
            const visible = (await db
                .select()
                .from(files)
                .innerJoin(channels, eq(files.channelId, channels.id))
                .where(condition)
                .orderBy(desc(files.updatedAt)))
                .filter((row) => !isKeepKey(row.files.key));
            pageNotes = visible.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
        } catch (err) {
            const cause = (err as { cause?: unknown }).cause;
            console.error("[HomePage] DB page query failed", {
                message: (err as Error).message,
                cause: cause instanceof Error
                    ? { message: cause.message, stack: cause.stack, name: cause.name }
                    : cause,
                stack: (err as Error).stack,
            });
            throw err;
        }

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
                            {pageNotes.map(({ files: file, channels: channel }) => {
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
                                            <Link href={`/${l}/channels/${channel.id}`} className="hover:underline">
                                                {channel.name}
                                            </Link>
                                            {prefix && (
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

    let rootItems: ReturnType<typeof buildHomeRootItems> = [];
    try {
        const rows = (await db
            .select()
            .from(files)
            .innerJoin(channels, eq(files.channelId, channels.id))
            .where(baseCondition))
            .filter((row) => !isKeepKey(row.files.key));
        const channelMap = new Map<string, { id: string; name: string; updatedAt: number }>();
        for (const row of rows) {
            channelMap.set(row.channels.id, {
                id: row.channels.id,
                name: row.channels.name,
                updatedAt: row.channels.updatedAt,
            });
        }
        rootItems = buildHomeRootItems(
            [...channelMap.values()],
            rows.map((row) => row.files),
        );
    } catch (err) {
        const cause = (err as { cause?: unknown }).cause;
        console.error("[HomePage] DB root listing query failed", {
            message: (err as Error).message,
            cause: cause instanceof Error
                ? { message: cause.message, stack: cause.stack, name: cause.name }
                : cause,
            stack: (err as Error).stack,
        });
        throw err;
    }

    const totalPages = Math.max(1, Math.ceil(rootItems.length / PAGE_SIZE));
    const currentPage = Math.min(page, totalPages);
    const pageItems = rootItems.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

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
