import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

// 커버레터는 브라우저에서 작성하고, PDF는 서버가 같은 페이지를 Chromium으로 열어 인쇄함
// 이때 작성한 내용을 페이지 스크립트보다 먼저 window에 넣어 둠 (pdf/route.ts 참고)
declare global {
  interface Window {
    __COVER_LETTER__?: unknown;
  }
}

export interface CoverLetter {
  /** 서명("홍길동 드림")과 PDF 파일 이름에 쓰는 이름 (비어 있으면 서명을 넣지 않음) */
  name: string;
  /** 바닥글에 넣을 이름. 서명과 다르게 쓸 수 있음 (예: 서명은 한글, 바닥글은 영문) */
  footerName: string;
  /** 바닥글에 넣을 웹사이트나 이메일 (비어 있으면 표시하지 않음, resolveLink 참고) */
  link: string;
  /** 맨 위 문서 제목 (비어 있으면 표시하지 않음) */
  title: string;
  /** "YYYY-MM-DD", 맨 위 제목 위에 표시 (비어 있으면 표시하지 않음) */
  date: string;
  /** 줄마다 한 문단 */
  body: string;
}

// 내비게이션의 PDF 저장 버튼이 편집기 안의 폼을 제출할 때 쓰는 id
export const COVER_LETTER_FORM_ID = "cover-letter-pdf";

// 입력란 최대 길이 (서버에서도 같은 기준으로 잘라 지나치게 큰 요청을 막음)
export const COVER_LETTER_LIMITS = {
  line: 200,
  body: 10_000,
};

export function today(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export function createTemplate(lang: Locale): CoverLetter {
  const { template } = getDictionary(lang);
  return {
    name: "",
    footerName: "",
    link: "",
    title: template.title,
    date: today(),
    body: "",
  };
}

// localStorage나 요청 본문처럼 믿을 수 없는 값을 커버레터 형태로 맞춤 (객체가 아니면 null)
// 없는 항목은 기본 틀 값으로 채움 (나중에 추가된 항목이 없는 예전 저장본도 그대로 열리도록)
export function parseCoverLetter(
  value: unknown,
  lang: Locale,
): CoverLetter | null {
  if (!value || typeof value !== "object") return null;
  const data = value as Record<string, unknown>;
  const template = createTemplate(lang);

  const field = (key: keyof CoverLetter, max: number) => {
    const item = data[key];
    return typeof item === "string" ? item.slice(0, max) : template[key];
  };
  const date = field("date", 10);

  return {
    name: field("name", COVER_LETTER_LIMITS.line),
    footerName: field("footerName", COVER_LETTER_LIMITS.line),
    link: field("link", COVER_LETTER_LIMITS.line),
    title: field("title", COVER_LETTER_LIMITS.line),
    date: date === "" || /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : "",
    body: field("body", COVER_LETTER_LIMITS.body),
  };
}

// 빈 줄은 건너뛰고 한 줄을 한 문단으로 나눔
export function splitParagraphs(body: string): string[] {
  return body
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

// 바닥글에 넣을 링크 입력값을 표시할 글자와 연결할 주소로 나눔 (비어 있으면 null)
// 이메일은 mailto:, 도메인처럼 보이면 https://로 연결하고, 그 밖의 글자(전화번호 등)는 링크 없이 그대로 표시
// http·https·mailto 외의 주소(javascript: 등)는 만들지 않음
export function resolveLink(
  value: string,
): { label: string; href?: string } | null {
  const text = value.trim();
  if (!text) return null;

  if (/^[^\s@/]+@[^\s@/]+\.[^\s@/]+$/.test(text)) {
    return { label: text, href: `mailto:${text}` };
  }

  try {
    const url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
    // 최상위 도메인이 없으면(점이 없는 글자, 숫자로 끝나는 전화번호 등) 주소로 보지 않음
    if (/\.(?:[a-z]{2,}|xn--[a-z\d-]+)$/.test(url.hostname)) {
      return {
        label: text.replace(/^https?:\/\//i, "").replace(/\/$/, ""),
        href: url.href,
      };
    }
  } catch {
    // 주소 형식이 아니면 글자만 표시
  }
  return { label: text };
}
