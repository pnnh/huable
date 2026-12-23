import type { LangKey } from "@/lib/language";

import en from "@/locales/en.json";
import zh from "@/locales/zh.json";

type LocaleMessages = typeof en;

const locales: Record<LangKey, LocaleMessages> = {
  en,
  zh,
};

export function t(lang: LangKey, key: keyof LocaleMessages): string {
  return locales[lang]?.[key] ?? locales.en[key] ?? key;
}
