export const locales = ["ko", "en"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "ko";

// 한국어는 접두사 없이(/), 영어는 /en 아래에 둠 (proxy.ts 참고)
export function localizePath(lang: Locale, path: string): string {
  if (lang === "en") return path === "/" ? "/en" : `/en${path}`;
  return path;
}
