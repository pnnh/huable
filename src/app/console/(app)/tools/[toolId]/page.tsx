import { notFound, redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db/index";
import { tools } from "@/db/schema";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ToolEditorClient from "@/components/ToolEditorClient";
import { t } from "@/lib/i18n";
import { getConsoleLang } from "@/lib/console-lang";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ toolId: string }> };

export default async function EditToolPage({ params }: Props) {
    const { toolId } = await params;
    const l = await getConsoleLang();
    const user = await getCurrentUser();
    if (user.sysrole !== "admin") {
        redirect("/console");
    }

    const [tool] = await getDb().select().from(tools).where(eq(tools.id, toolId)).limit(1);
    if (!tool) notFound();

    return (
        <>
            <SiteHeader lang={l} />
            <main className="flex-1 w-full max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <h1 className="text-2xl font-bold text-gray-900 mb-8">{t(l, "editTool")}</h1>
                <ToolEditorClient
                    toolId={tool.id}
                    defaultTitle={tool.title}
                    defaultIntro={tool.intro}
                    defaultUrl={tool.url}
                    labels={{
                        toolTitle: t(l, "toolTitle"),
                        toolIntro: t(l, "toolIntro"),
                        toolUrl: t(l, "toolUrl"),
                        save: t(l, "save"),
                        cancel: t(l, "cancel"),
                        invalidTool: t(l, "invalidTool"),
                        saveFailed: t(l, "saveFailed"),
                        deleteTool: t(l, "deleteTool"),
                        deleteToolConfirm: t(l, "deleteToolConfirm"),
                    }}
                />
            </main>
            <SiteFooter lang={l} />
        </>
    );
}
