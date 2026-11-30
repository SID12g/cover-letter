import Image from "next/image";
import CoverLetterGenerator from "@/components/CoverLetterGenerator";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { COVER_LETTER_FORM_ID } from "@/utils/cover-letter";

// 내비게이션의 GitHub 아이콘이 여는 이 프로젝트의 소스 코드 저장소
const REPOSITORY_URL = "https://github.com/sid12g/cover-letter";

export default async function Home({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const lang = (await params).lang as Locale;
  const dict = getDictionary(lang);

  return (
    <>
      {/* 반투명 배경 아래로 미리보기와 (넓은 화면에서는) 편집 패널이 스크롤되어 지나감 */}
      <header className="sticky top-0 z-10 bg-background/85 backdrop-blur-md print:hidden">
        <div className="mx-auto flex max-w-[calc(360px+32px+793.7px+32px)] items-center justify-between gap-5 px-4 py-3">
          <h1 className="truncate text-sm leading-[normal] font-semibold text-primary">
            {dict.heading}
          </h1>
          <nav className="flex shrink-0 items-center gap-5">
            <a
              href={REPOSITORY_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={dict.github}
              title={dict.github}
              className="-m-1 block p-1 transition-opacity duration-150 hover:opacity-60"
            >
              {/* 지구본 아이콘과 같은 색, 다크 모드에서는 반전 */}
              <Image
                src="/icons/github.svg"
                alt=""
                width={16}
                height={16}
                className="size-4 dark:invert"
              />
            </a>
            <LanguageSwitcher lang={lang} />
            {/* 모바일·인앱 브라우저에서도 저장할 수 있도록 인쇄 대화상자 대신 서버에서 만든 PDF를 엶 (편집기 안의 폼을 제출) */}
            <button
              type="submit"
              form={COVER_LETTER_FORM_ID}
              className="rounded-lg bg-invert-bg px-3 py-1.5 text-xs leading-[normal] font-medium whitespace-nowrap text-invert-fg transition-colors duration-150 hover:bg-invert-hover"
            >
              {dict.print}
            </button>
          </nav>
        </div>
      </header>
      <main className="px-4 pt-4 pb-16 print:p-0">
        <CoverLetterGenerator key={lang} lang={lang} />
      </main>
    </>
  );
}
