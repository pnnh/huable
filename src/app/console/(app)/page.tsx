import { eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db/index";
import { channels } from "@/db/schema";
import { countOwnedFiles } from "@/lib/directory-query";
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

    const userChannels = await db.select().from(channels).where(eq(channels.userId, user.id));
    const ownedCounts = await countOwnedFiles(db, user.id);
    const privateCount = ownedCounts.find((row) => !row.channelId)?.value ?? 0;
    const channelCounts = new Map(ownedCounts.filter((row) => row.channelId).map((row) => [row.channelId!, row.value]));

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
                <div className="space-y-3 mb-10">
                    <Link href="/console/spaces/private" className="block rounded-lg border border-gray-200 bg-white p-4 hover:border-blue-300">
                        <p className="font-medium text-gray-900">{t(l, "privateSpace")}</p>
                        <p className="text-sm text-gray-500">{privateCount} {t(l, "files")}</p>
                    </Link>
                    {userChannels.map((channel) => (
                        <Link
                            key={channel.id}
                            href={`/console/channels/${channel.id}/files`}
                            className="block rounded-lg border border-gray-200 bg-white p-4 hover:border-blue-300"
                        >
                            <p className="font-medium text-gray-900">{channel.name}</p>
                            <p className="text-sm text-gray-500">
                                {channelCounts.get(channel.id) ?? 0} {t(l, "files")}
                            </p>
                        </Link>
                    ))}
                </div>
                <div className="flex gap-4">
                    <Link href={`/console/channels`} className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700">
                        {t(l, "manageChannels")}
                    </Link>
                </div>
                {user.sysrole === "admin" && (
                    <div className="mt-3 flex gap-4">
                        <Link href={`/console/users`} className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-md hover:bg-indigo-700">
                            {t(l, "manageUsers")}
                        </Link>
                        <Link href={`/console/approvals`} className="inline-flex items-center px-4 py-2 bg-amber-600 text-white text-sm font-medium rounded-md hover:bg-amber-700">
                            {t(l, "manageApprovals")}
                        </Link>
                        <Link href={`/console/tools`} className="inline-flex items-center px-4 py-2 bg-slate-700 text-white text-sm font-medium rounded-md hover:bg-slate-800">
                            {t(l, "manageTools")}
                        </Link>
                    </div>
                )}
            </main>
            <SiteFooter lang={l} />
        </>
    );
}
