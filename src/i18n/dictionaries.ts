import type { Locale } from "./config";

export const dictionaries = {
  ko: {
    title: "커버레터",
    description: "커버레터를 작성하고 A4 PDF로 저장합니다.",
    languageName: "한국어",
    github: "GitHub 저장소",
    print: "PDF 저장",
    heading: "커버레터",
    autosave: "이 브라우저에 자동으로 저장됩니다.",
    name: "이름",
    namePlaceholder: "홍길동",
    nameHint: "서명·파일 이름에 표시",
    footerName: "바닥글 이름",
    footerNamePlaceholder: "Gildong Hong",
    footerNameHint: "바닥글에 표시",
    link: "링크",
    linkPlaceholder: "example.com 또는 이메일",
    linkHint: "바닥글에 표시",
    documentTitle: "문서 제목",
    date: "날짜",
    today: "오늘",
    body: "본문",
    bodyPlaceholder: "줄을 바꾸면 문단이 나뉩니다.",
    characters: (count: number) => `${count.toLocaleString("ko-KR")}자`,
    reset: "처음 상태로 되돌리기",
    resetConfirm: "작성한 내용을 모두 지우고 처음 상태로 되돌릴까요?",
    // 맨 끝 서명 (이름을 입력했을 때만 넣음). closing은 서명 위 줄에 넣는 맺음말
    closing: null,
    signature: (name: string) => `${name} 드림`,
    // PDF 파일 이름이자 PDF 문서 제목
    fileName: (name: string) => (name ? `${name} 커버레터` : "커버레터"),
    template: {
      title: "커버레터",
    },
  },
  en: {
    title: "Cover Letter",
    description: "Write a cover letter and save it as an A4 PDF.",
    languageName: "English",
    github: "GitHub repository",
    print: "Save PDF",
    heading: "Cover Letter",
    autosave: "Saved automatically in this browser.",
    name: "Name",
    namePlaceholder: "Jane Doe",
    nameHint: "Shown in signature and file name",
    footerName: "Footer name",
    footerNamePlaceholder: "Jane Doe",
    footerNameHint: "Shown in footer",
    link: "Link",
    linkPlaceholder: "example.com or email",
    linkHint: "Shown in footer",
    documentTitle: "Document title",
    date: "Date",
    today: "Today",
    body: "Body",
    bodyPlaceholder: "Each new line starts a new paragraph.",
    characters: (count: number) =>
      `${count.toLocaleString("en-US")} ${count === 1 ? "character" : "characters"}`,
    reset: "Reset to template",
    resetConfirm:
      "Clear everything you've written and reset to the template?",
    closing: "Sincerely,",
    signature: (name: string) => name,
    fileName: (name: string) =>
      name ? `${name} Cover Letter` : "Cover Letter",
    template: {
      title: "Cover Letter",
    },
  },
} satisfies Record<Locale, unknown>;

export function getDictionary(lang: Locale) {
  return dictionaries[lang];
}
