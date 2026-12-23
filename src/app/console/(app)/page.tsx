import { eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db/index";
import { channels, notes } from "@/db/schema";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Link from "next/link";
import { t } from "@/lib/i18n";
import { getConsoleLang } from "@/lib/console-lang";

export const dynamic = "force-dynamic";

export default async function ConsolePage() {
    const l = await getConsoleLang();

    const user = await getCurrentUser();
    const db = getDb();

    const channelCount = await db.$count(channels, eq(channels.userId, user.id));
    const noteCount = await db.$count(notes, eq(notes.userId, user.id));

    return (
        <>
            <SiteHeader lang={l} />
            <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <h1 className="text-2xl font-bold text-gray-900 mb-2">{t(l, "console")}</h1>
                <p className="text-gray-500 mb-8">
                    {t(l, "welcomeUser")},{" "}
                    <Link href={`/console/profile`} className="font-medium text-blue-600 hover:underline">
                        {user.nickname || user.name}
                    </Link>
                    {process.env.NODE_ENV === "development" && (
                        <>
                            {" · "}
                            <Link href={`/console/signout`} className="text-sm text-blue-600 hover:underline">
                                {t(l, "signOut")}
                            </Link>
                        </>
                    )}
                </p>
                <div className="grid grid-cols-2 gap-6 mb-10">
                    <div className="rounded-lg border border-gray-200 bg-white p-6">
                        <p className="text-3xl font-bold text-gray-900">{channelCount}</p>
                        <p className="text-gray-500 mt-1">{t(l, "channels")}</p>
                    </div>
                    <div className="rounded-lg border border-gray-200 bg-white p-6">
                        <p className="text-3xl font-bold text-gray-900">{noteCount}</p>
                        <p className="text-gray-500 mt-1">{t(l, "notes")}</p>
                    </div>
                </div>
                <div className="flex gap-4">
                    <Link
                        href={`/console/channels`}
                        className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700"
                    >
                        {t(l, "manageChannels")}
                    </Link>
                    <Link
                        href={`/console/notes`}
                        className="inline-flex items-center px-4 py-2 bg-gray-800 text-white text-sm font-medium rounded-md hover:bg-gray-900"
                    >
                        {t(l, "manageNotes")}
                    </Link>
                </div>
                {user.sysrole === "admin" && (
                    <div className="mt-3 flex gap-4">
                        <Link
                            href={`/console/users`}
                            className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-md hover:bg-indigo-700"
                        >
                            {t(l, "manageUsers")}
                        </Link>
                        <Link
                            href={`/console/approvals`}
                            className="inline-flex items-center px-4 py-2 bg-amber-600 text-white text-sm font-medium rounded-md hover:bg-amber-700"
                        >
                            {t(l, "manageApprovals")}
                        </Link>
                    </div>
                )}
            </main>
            <SiteFooter lang={l} />
        </>
    );
}
