"use client";

import { usePathname, useRouter } from "next/navigation";
import { supportedLanguages } from "@/lib/language";
import type { LangKey } from "@/lib/language";

const LANG_COOKIE_NAME = "lang";
const LANG_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

type Props = {
    currentLang: LangKey;
    /** Path segment after the lang prefix. E.g. "" for home, "tools/basex/" for detail page */
    pathSuffix?: string;
};

function writeLangCookie(lang: LangKey) {
    document.cookie = `${LANG_COOKIE_NAME}=${lang}; path=/; max-age=${LANG_COOKIE_MAX_AGE}; samesite=lax`;
}

export default function LanguageSelector({ currentLang, pathSuffix = "" }: Props) {
    const router = useRouter();
    const pathname = usePathname();
    const isConsole = pathname === "/console" || pathname.startsWith("/console/");

    function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
        const nextLang = e.target.value as LangKey;
        writeLangCookie(nextLang);
        if (isConsole) {
            router.refresh();
            return;
        }
        router.push(`/${nextLang}/${pathSuffix}`);
    }

    return (
        <select
            value={currentLang}
            onChange={handleChange}
            className="text-sm border border-gray-200 rounded-md px-2 py-1 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
        >
            {supportedLanguages.map((l) => (
                <option key={l.key} value={l.key}>
                    {l.name}
                </option>
            ))}
        </select>
    );
}
