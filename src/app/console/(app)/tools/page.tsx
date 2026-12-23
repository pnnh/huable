import { redirect } from "next/navigation";
import { asc } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db/index";
import { tools } from "@/db/schema";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Link from "next/link";
import { t } from "@/lib/i18n";
import { getConsoleLang } from "@/lib/console-lang";

export const dynamic = "force-dynamic";

export default async function ToolsAdminListPage() {
    const l = await getConsoleLang();
    const user = await getCurrentUser();
    if (user.sysrole !== "admin") {
        redirect("/console");
    }

    const rows = await getDb().select().from(tools).orderBy(asc(tools.id));

    return (
        <>
            <SiteHeader lang={l} />
            <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="flex items-center justify-between mb-8">
                    <h1 className="text-2xl font-bold text-gray-900">{t(l, "manageTools")}</h1>
                    <Link
                        href="/console/tools/new"
                        className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700"
                    >
                        {t(l, "newTool")}
                    </Link>
                </div>
                {rows.length === 0 ? (
                    <p className="text-gray-500">{t(l, "noToolsYet")}</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="text-xs text-gray-500 uppercase border-b border-gray-200">
                                <tr>
                                    <th className="py-3 pr-4">ID</th>
                                    <th className="py-3 pr-4">{t(l, "toolTitle")}</th>
                                    <th className="py-3 pr-4">{t(l, "toolIntro")}</th>
                                    <th className="py-3 pr-4">{t(l, "toolUrl")}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {rows.map((tool) => (
                                    <tr key={tool.id}>
                                        <td className="py-3 pr-4">
                                            <Link href={`/console/tools/${tool.id}`} className="text-blue-600 hover:underline font-medium">
                                                {tool.id}
                                            </Link>
                                        </td>
                                        <td className="py-3 pr-4 text-gray-900">{tool.title}</td>
                                        <td className="py-3 pr-4 text-gray-500 max-w-xs truncate">{tool.intro}</td>
                                        <td className="py-3 pr-4 text-gray-500 break-all">{tool.url}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </main>
            <SiteFooter lang={l} />
        </>
    );
}
