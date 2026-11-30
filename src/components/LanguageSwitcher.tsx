"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { localizePath, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

// 리라이트된 경로(/ko/...)에서도 동작하도록 언어 접두사를 제거한 뒤 전환
function switchPath(pathname: string | null, target: Locale): string {
  const rest = (pathname ?? "/").replace(/^\/(ko|en)(?=\/|$)/, "") || "/";
  return localizePath(target, rest);
}

export default function LanguageSwitcher({ lang }: { lang: Locale }) {
  const pathname = usePathname();
  const target: Locale = lang === "ko" ? "en" : "ko";
  const label = getDictionary(target).languageName;

  return (
    <Link
      href={switchPath(pathname, target)}
      hrefLang={target}
      aria-label={label}
      title={label}
      className="-m-1 block p-1 transition-opacity duration-150 hover:opacity-60"
    >
      {/* 원본 색상 그대로 표시하고, 다크 모드에서는 반전해 배경 위에서 보이도록 함 */}
      <Image
        src="/icons/globe.svg"
        alt=""
        width={16}
        height={16}
        className="size-4 dark:invert"
      />
    </Link>
  );
}
