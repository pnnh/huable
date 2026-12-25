import { eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db/index";
import { channels } from "@/db/schema";
import { countOwnedFiles } from "@/lib/directory-query";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Link from "next/link";
import { t } from "@/lib/i18n";
import ApprovalStatusBadge from "@/components/ApprovalStatusBadge";
import { getConsoleLang } from "@/lib/console-lang";

export const dynamic = "force-dynamic";

export default async function ChannelsListPage() {
    const l = await getConsoleLang();

    const user = await getCurrentUser();
    const db = getDb();

    const userChannels = await db
        .select()
        .from(channels)
        .where(eq(channels.userId, user.id));

    const ownedCounts = await countOwnedFiles(db, user.id);
    const noteCounts = new Map(
        ownedCounts.filter((row) => row.channelId).map((row) => [row.channelId!, row.value]),
    );

    return (
        <>
            <SiteHeader lang={l} />
            <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="flex items-center justify-between mb-8">
                    <h1 className="text-2xl font-bold text-gray-900">{t(l, "channels")}</h1>
                    <Link
                        href={`/console/channels/new`}
                        className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700"
                    >
                        {t(l, "newChannel")}
                    </Link>
                </div>
                {userChannels.length === 0 ? (
                    <p className="text-gray-500">{t(l, "noChannelsYet")}</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="text-xs text-gray-500 uppercase border-b border-gray-200">
                                <tr>
                                    <th className="py-3 pr-4">{t(l, "channelName")}</th>
                                    <th className="py-3 pr-4">{t(l, "noteStatus")}</th>
                                    <th className="py-3 pr-4">{t(l, "files")}</th>
                                    <th className="py-3 pr-4">{t(l, "created")}</th>
                                    <th className="py-3"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {userChannels.map((ch) => (
                                    <tr key={ch.id}>
                                        <td className="py-3 pr-4">
                                            <Link href={`/console/channels/${ch.id}`} className="text-blue-600 hover:underline font-medium">
                                                {ch.name}
                                            </Link>
                                        </td>
                                        <td className="py-3 pr-4">
                                            <ApprovalStatusBadge
                                                status={ch.approvalStatus}
                                                labels={{
                                                    statusDraft: t(l, "statusDraft"),
                                                    statusPending: t(l, "statusPending"),
                                                    statusApproved: t(l, "statusApproved"),
                                                    statusRejected: t(l, "statusRejected"),
                                                }}
                                            />
                                        </td>
                                        <td className="py-3 pr-4 text-gray-500">{noteCounts.get(ch.id) ?? 0}</td>
                                        <td className="py-3 pr-4 text-gray-500">{new Date(ch.createdAt).toLocaleDateString()}</td>
                                        <td className="py-3">
                                            <Link
                                                href={`/console/channels/${ch.id}/files`}
                                                className="text-xs text-blue-600 hover:underline whitespace-nowrap"
                                            >
                                                {t(l, "manageChannelNotes")}
                                            </Link>
                                        </td>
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
