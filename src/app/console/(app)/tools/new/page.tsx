import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ToolEditorClient from "@/components/ToolEditorClient";
import { t } from "@/lib/i18n";
import { getConsoleLang } from "@/lib/console-lang";

export const dynamic = "force-dynamic";

export default async function NewToolPage() {
    const l = await getConsoleLang();
    const user = await getCurrentUser();
    if (user.sysrole !== "admin") {
        redirect("/console");
    }

    return (
        <>
            <SiteHeader lang={l} />
            <main className="flex-1 w-full max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <h1 className="text-2xl font-bold text-gray-900 mb-8">{t(l, "newTool")}</h1>
                <ToolEditorClient
                    defaultTitle=""
                    defaultIntro=""
                    defaultUrl=""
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
