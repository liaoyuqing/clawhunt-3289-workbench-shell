import { zhCN } from "../locales/zh-CN";

export const DEFAULT_LOCALE = "zh-CN";
export const TITLE_SUFFIX = "会员空间平台";

const dictionaries: Record<string, Record<string, string>> = {
  "zh-CN": zhCN,
};

export function t(key: string | undefined, locale: string = DEFAULT_LOCALE): string {
  if (!key) return "";
  const dictionary = dictionaries[locale] ?? zhCN;
  return dictionary[key] ?? key;
}

export function translateTitle(titleKey?: string, locale: string = DEFAULT_LOCALE): string {
  const label = t(titleKey, locale);
  if (!label) return TITLE_SUFFIX;
  return label + " - " + TITLE_SUFFIX;
}
