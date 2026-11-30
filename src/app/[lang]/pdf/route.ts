import type { NextRequest } from "next/server";
import { locales, localizePath, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { parseCoverLetter } from "@/utils/cover-letter";
import { inlinePdfDisposition, printToPdf } from "@/utils/pdf";

// 커버레터 내용은 브라우저에만 있으므로 편집기가 폼으로 보내 준 내용을 받아,
// 서버의 Chromium으로 커버레터 페이지를 열 때 페이지 스크립트보다 먼저 넣어 두고 인쇄함
export const dynamic = "force-dynamic";
export const maxDuration = 60;

// 입력란 최대 길이(COVER_LETTER_LIMITS)를 모두 채워도 넉넉한 크기
const MAX_PAYLOAD_LENGTH = 100_000;

function badRequest() {
  return new Response("Bad Request", { status: 400 });
}

export async function POST(
  request: NextRequest,
  ctx: RouteContext<"/[lang]/pdf">,
) {
  const lang = (await ctx.params).lang as Locale;
  if (!locales.includes(lang)) {
    return new Response("Not Found", { status: 404 });
  }

  const form = await request.formData().catch(() => null);
  const raw = form?.get("data");
  if (typeof raw !== "string" || raw.length > MAX_PAYLOAD_LENGTH) {
    return badRequest();
  }

  let letter;
  try {
    letter = parseCoverLetter(JSON.parse(raw), lang);
  } catch {
    return badRequest();
  }
  if (!letter) return badRequest();

  // 서명 이름을 쓰고, 비어 있으면 바닥글 이름을 씀
  const fileName = getDictionary(lang).fileName(
    letter.name.trim() || letter.footerName.trim(),
  );
  const url = new URL(localizePath(lang, "/"), request.nextUrl.origin);
  const pdf = await printToPdf(url.toString(), {
    title: fileName,
    // 편집 패널과 A4 미리보기가 나란히 놓여도 미리보기가 축소되지 않는 폭
    width: 1440,
    beforeNavigate: (page) =>
      page.evaluateOnNewDocument((data) => {
        window.__COVER_LETTER__ = data;
      }, letter),
    waitForSelector: "[data-cover-letter]",
  });

  return new Response(Buffer.from(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": inlinePdfDisposition(
        `${fileName}.pdf`,
        "cover-letter.pdf",
      ),
      "Cache-Control": "private, no-store",
    },
  });
}
