import { cookies, headers } from "next/headers";
import { defaultLanguage, getTargetLang, isValidLang } from "@/lib/language";
import type { LangKey } from "@/lib/language";

export const LANG_COOKIE_NAME = "lang";

export async function getConsoleLang(): Promise<LangKey> {
  const cookieStore = await cookies();
  const fromCookie = cookieStore.get(LANG_COOKIE_NAME)?.value;
  if (fromCookie && isValidLang(fromCookie)) return fromCookie;

  const headersList = await headers();
  const acceptLang = headersList.get("Accept-Language") ?? "";
  const matched = getTargetLang(acceptLang, defaultLanguage);
  return isValidLang(matched) ? matched : defaultLanguage;
}
