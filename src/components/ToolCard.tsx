import type { LangKey } from "@/lib/language";
import { t } from "@/lib/i18n";

export type PublicTool = {
    id: string;
    title: string;
    intro: string;
    url: string;
};

type Props = {
    tool: PublicTool;
    lang: LangKey;
};

export default function ToolCard({ tool, lang }: Props) {
    return (
        <div className="group relative flex flex-col bg-white rounded-2xl shadow-sm ring-1 ring-gray-200 overflow-hidden">
            <div className="flex flex-col flex-1 p-6 gap-4">
                <h2 className="text-lg font-semibold text-gray-900">{tool.title}</h2>
                <p className="text-sm text-gray-500 leading-relaxed line-clamp-3">{tool.intro}</p>
            </div>
            <div className="px-6 pb-5 pt-0 flex items-center justify-end">
                <a
                    href={tool.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 transition-colors shadow-sm"
                >
                    {t(lang, "launchTool")}
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5">
                        <path fillRule="evenodd" d="M4.25 5.5a.75.75 0 0 0-.75.75v8.5c0 .414.336.75.75.75h8.5a.75.75 0 0 0 .75-.75v-4a.75.75 0 0 1 1.5 0v4A2.25 2.25 0 0 1 12.75 17h-8.5A2.25 2.25 0 0 1 2 14.75v-8.5A2.25 2.25 0 0 1 4.25 4h5a.75.75 0 0 1 0 1.5h-5Z" clipRule="evenodd" />
                        <path fillRule="evenodd" d="M6.194 12.753a.75.75 0 0 0 1.06.053L16.5 4.44v2.81a.75.75 0 0 0 1.5 0v-4.5a.75.75 0 0 0-.75-.75h-4.5a.75.75 0 0 0 0 1.5h2.553l-9.056 8.194a.75.75 0 0 0-.053 1.06Z" clipRule="evenodd" />
                    </svg>
                </a>
            </div>
        </div>
    );
}
