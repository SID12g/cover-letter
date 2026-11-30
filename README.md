# cover-letter

조성민의 커버레터를 이력서([sid12g.dev/resume](https://sid12g.dev/resume))와 같은 스타일로 작성하고 PDF로 저장하는 도구입니다.

## 프로젝트 실행

```bash
pnpm install
pnpm dev
```

- 한국어: `/`, 영어: `/en`
- 작성한 내용은 브라우저의 localStorage에 언어별로 자동 저장되며 서버에는 남지 않습니다.

## PDF 저장

모바일·인앱 브라우저는 `window.print()`로 PDF를 저장하지 못하는 경우가 많아, 서버에서 Chromium으로 인쇄합니다.

1. 상단 "PDF 저장" 버튼이 작성한 내용을 `POST /pdf`(영어는 `/en/pdf`)로 보냅니다.
2. 서버가 같은 페이지를 Chromium으로 열면서, 페이지 스크립트보다 먼저 내용을 `window.__COVER_LETTER__`에 넣어 둡니다.
3. 미리보기가 그려지면 A4로 인쇄해 PDF를 새 탭에 엽니다.

로컬에서는 설치된 Chrome을, Vercel에서는 `@sparticuz/chromium`을 사용합니다.

## 구조

| 경로                                | 역할                                          |
| ----------------------------------- | --------------------------------------------- |
| `src/app/[lang]/page.tsx`           | 페이지 (내비게이션 + 편집기)                  |
| `src/app/[lang]/pdf/route.ts`       | PDF 생성                                      |
| `src/components/CoverLetterEditor`  | 편집 상태·자동 저장·미리보기 블록 구성        |
| `src/components/CoverLetterForm`    | 입력 폼 (날짜·문서 제목·본문)                 |
| `src/components/A4Document`         | 블록을 A4 페이지로 나누고 화면 폭에 맞춰 축소 |
| `src/components/DocumentBlocks`     | 날짜·제목·문단·서명 스타일 (pt 단위)          |
| `src/i18n/dictionaries.ts`          | 문구, 서명("조성민 드림"), 기본 제목          |
| `src/utils/cover-letter.ts`         | 데이터 형태·검증·기본 틀                      |
| `src/utils/pdf.ts`                  | Chromium 실행·인쇄                            |
