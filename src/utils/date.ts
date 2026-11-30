import type { Locale } from "@/i18n/config";

// 날짜는 "YYYY-MM-DD"로 저장하고, 화면에는 로케일에 맞춰 표시합니다.
// ko: "2026.03.01", en: "Mar. 1, 2026" (en은 표기를 통일하기 위해 모든 달 뒤에 마침표를 붙입니다)
const MONTHS_EN = [
  "Jan.",
  "Feb.",
  "Mar.",
  "Apr.",
  "May.",
  "Jun.",
  "Jul.",
  "Aug.",
  "Sep.",
  "Oct.",
  "Nov.",
  "Dec.",
];

export function formatDate(date: string, lang: Locale): string {
  if (lang === "ko") return date.replaceAll("-", ".");

  const [year, month, day] = date.split("-");
  return `${MONTHS_EN[Number(month) - 1]} ${Number(day)}, ${year}`;
}
