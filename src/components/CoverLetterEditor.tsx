"use client";

import { useEffect, useState } from "react";
import A4Document, { type DocumentBlock } from "@/components/A4Document";
import CoverLetterForm from "@/components/CoverLetterForm";
import {
  DocumentDate,
  DocumentParagraph,
  DocumentSignature,
  DocumentTitle,
  estimate,
} from "@/components/DocumentBlocks";
import { localizePath, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import {
  COVER_LETTER_FORM_ID,
  createTemplate,
  parseCoverLetter,
  resolveLink,
  splitParagraphs,
  type CoverLetter,
} from "@/utils/cover-letter";
import { formatDate } from "@/utils/date";

// 제목과 본문 사이 간격(pt)과, 그보다 좁은 문단·날짜와 제목 사이 간격
const SECTION_GAP = 28;
const PARAGRAPH_GAP = 12;
const DATE_GAP = 12;

function storageKey(lang: Locale): string {
  return `cover-letter:${lang}`;
}

// 서버에서 PDF를 만들 때는 주입된 내용을, 아니면 이 브라우저에 저장된 내용을, 둘 다 없으면 기본 틀을 씀
function loadLetter(lang: Locale): CoverLetter {
  const injected = parseCoverLetter(window.__COVER_LETTER__, lang);
  if (injected) return injected;

  try {
    const saved = localStorage.getItem(storageKey(lang));
    const parsed = saved ? parseCoverLetter(JSON.parse(saved), lang) : null;
    if (parsed) return parsed;
  } catch {
    // 저장소를 쓸 수 없거나 저장된 값이 깨졌으면 기본 틀로 시작
  }
  return createTemplate(lang);
}

// 날짜 → 문서 제목 → 본문 → 서명 순서
function buildBlocks(letter: CoverLetter, lang: Locale): DocumentBlock[] {
  const blocks: DocumentBlock[] = [];

  if (letter.date) {
    blocks.push({
      key: "date",
      node: <DocumentDate>{formatDate(letter.date, lang)}</DocumentDate>,
      gap: 0,
      estimate: estimate.date,
    });
  }

  const title = letter.title.trim();
  if (title) {
    blocks.push({
      key: "title",
      node: <DocumentTitle>{title}</DocumentTitle>,
      gap: DATE_GAP,
      estimate: estimate.title,
    });
  }

  // 날짜·제목 바로 다음 문단은 넓게, 본문 문단끼리는 좁게 띄움 (페이지 첫 블록이면 간격 없음)
  splitParagraphs(letter.body).forEach((text, i) => {
    blocks.push({
      key: `paragraph-${i}`,
      node: <DocumentParagraph>{text}</DocumentParagraph>,
      gap: i === 0 ? SECTION_GAP : PARAGRAPH_GAP,
      estimate: estimate.paragraph(text),
    });
  });

  const name = letter.name.trim();
  if (name) {
    const { closing, signature } = getDictionary(lang);
    blocks.push({
      key: "signature",
      node: (
        <DocumentSignature closing={closing}>{signature(name)}</DocumentSignature>
      ),
      gap: SECTION_GAP,
      estimate: estimate.signature(Boolean(closing)),
    });
  }

  return blocks;
}

// 바닥글 왼쪽: "바닥글 이름 · 링크" (둘 중 있는 것만), 링크가 주소면 전체를 그 주소로 연결
function buildFooter(letter: CoverLetter) {
  const link = resolveLink(letter.link);
  return {
    label: [letter.footerName.trim(), link?.label].filter(Boolean).join(" · "),
    href: link?.href,
  };
}

export default function CoverLetterEditor({ lang }: { lang: Locale }) {
  const [letter, setLetter] = useState(() => loadLetter(lang));
  const footer = buildFooter(letter);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey(lang), JSON.stringify(letter));
    } catch {
      // 사생활 보호 모드 등으로 저장할 수 없으면 이번 방문 동안만 유지
    }
  }, [lang, letter]);

  // 다른 탭에서 고친 내용을 받아 와, 예전 내용이 남은 탭이 나중에 저장하면서 덮어쓰지 않게 함
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== storageKey(lang) || !event.newValue) return;
      try {
        const parsed = parseCoverLetter(JSON.parse(event.newValue), lang);
        if (parsed) setLetter(parsed);
      } catch {
        // 깨진 값이면 무시
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [lang]);

  return (
    <>
      {/* 열 폭을 minmax(0, 1fr)로 정해 A4(794px) 미리보기가 좁은 화면에서 열을 넓히지 않고 축소되게 함 */}
      <div className="mx-auto grid max-w-[calc(360px+32px+793.7px)] grid-cols-1 gap-8 lg:grid-cols-[360px_minmax(0,1fr)] lg:items-start print:block">
        {/* 넓은 화면에서는 편집 패널을 고정하고 따로 스크롤해, 미리보기를 내려 봐도 계속 고칠 수 있게 함 */}
        {/* 스크롤 영역을 내비게이션(약 50px)과 그 아래 여백(16px) 뒤까지 끌어올리고 같은 만큼 안쪽 여백을 줘서,
            내용은 원래 자리에서 시작하되 스크롤하면 미리보기처럼 반투명한 내비게이션 아래로 지나가게 함 */}
        <aside className="lg:sticky lg:top-0 lg:-mt-[66px] lg:max-h-[calc(100dvh-16px)] lg:overflow-y-auto lg:overscroll-contain lg:pt-[66px] lg:pr-1 print:hidden">
          <CoverLetterForm lang={lang} letter={letter} onChange={setLetter} />
        </aside>
        {/* 서버에서 PDF를 만들 때 이 요소가 나타난 뒤 인쇄함 ([lang]/pdf/route.ts) */}
        <div data-cover-letter="">
          <A4Document
            blocks={buildBlocks(letter, lang)}
            footerLabel={footer.label}
            footerHref={footer.href}
          />
        </div>
      </div>

      {/* 내비게이션의 PDF 저장 버튼이 이 폼을 제출해 서버에서 만든 PDF를 새 탭으로 엶 */}
      <form
        id={COVER_LETTER_FORM_ID}
        method="post"
        action={localizePath(lang, "/pdf")}
        target="_blank"
        hidden
      >
        <input type="hidden" name="data" value={JSON.stringify(letter)} />
      </form>
    </>
  );
}
