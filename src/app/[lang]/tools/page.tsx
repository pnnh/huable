import { notFound } from "next/navigation";
import { asc } from "drizzle-orm";
import { isValidLang } from "@/lib/language";
import type { LangKey } from "@/lib/language";
import { getDb } from "@/db/index";
import { tools } from "@/db/schema";
import ToolGrid from "@/components/ToolGrid";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { t } from "@/lib/i18n";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ lang: string }> };

export default async function ToolsPage({ params }: Props) {
    const { lang } = await params;
    if (!isValidLang(lang)) notFound();
    const l = lang as LangKey;
    const rows = await getDb().select().from(tools).orderBy(asc(tools.id));

    return (
        <>
            <SiteHeader lang={l} />
            <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="mb-10">
                    <h1 className="text-3xl font-bold tracking-tight text-gray-900 mb-3">
                        {t(l, "allTools")}
                    </h1>
                </div>
                {rows.length === 0 ? (
                    <p className="text-gray-500">{t(l, "noToolsYet")}</p>
                ) : (
                    <ToolGrid tools={rows} lang={l} />
                )}
            </main>
            <SiteFooter lang={l} />
        </>
    );
}
