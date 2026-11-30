import puppeteer, { type Browser, type Page } from "puppeteer-core";

// 모바일 브라우저와 카카오톡 같은 인앱 브라우저는 window.print()로 PDF를 저장하지 못하는 경우가 많아
// 서버에서 커버레터 페이지를 Chromium으로 인쇄해 PDF 파일로 내려줌 (데스크톱 인쇄 결과와 같고 링크도 유지)

async function launchBrowser(): Promise<Browser> {
  // Vercel: 함수에 포함된 서버리스용 Chromium 사용 (next.config.ts의 outputFileTracingIncludes)
  if (process.env.VERCEL) {
    const chromium = (await import("@sparticuz/chromium")).default;
    return puppeteer.launch({
      args: await puppeteer.defaultArgs({
        args: chromium.args,
        headless: "shell",
      }),
      executablePath: await chromium.executablePath(),
      headless: "shell",
    });
  }

  // 로컬: 설치된 Chrome 사용
  return puppeteer.launch({ channel: "chrome", headless: true });
}

interface PrintOptions {
  /** 창 폭(px). 문서가 화면 축소(zoom) 없이 그려질 만큼 넓어야 함 */
  width?: number;
  /** 페이지를 열기 전에 실행 (인쇄할 내용 주입 등) */
  beforeNavigate?: (page: Page) => Promise<unknown>;
  /** 이 요소가 나타난 뒤에 인쇄 (클라이언트에서만 그리는 문서) */
  waitForSelector?: string;
  /** PDF 문서 제목 (PDF 뷰어 탭 등에 표시됨). 없으면 페이지 제목을 씀 */
  title?: string;
}

export async function printToPdf(
  url: string,
  { width = 1024, beforeNavigate, waitForSelector, title }: PrintOptions = {},
): Promise<Uint8Array> {
  const browser = await launchBrowser();

  try {
    const page = await browser.newPage();

    // 배포 보호가 켜진 미리보기 배포에서도 페이지에 접근할 수 있도록 함
    const bypassSecret = process.env.VERCEL_AUTOMATION_BYPASS_SECRET;
    if (bypassSecret) {
      await page.setExtraHTTPHeaders({
        "x-vercel-protection-bypass": bypassSecret,
      });
    }

    // 분석 요청을 막음: 외부 요청(Google Tag Manager 등)과, 같은 사이트에서 불러오는 Vercel Analytics·Speed Insights
    // (서버의 인쇄가 방문으로 집계되지 않고, 분석 요청 때문에 networkidle0 대기가 길어지지 않도록)
    const { origin } = new URL(url);
    await page.setRequestInterception(true);
    page.on("request", (request) => {
      const target = new URL(request.url());
      if (target.protocol !== "http:" && target.protocol !== "https:") {
        return void request.continue();
      }
      const blocked =
        target.origin !== origin ||
        /^\/_vercel\/(insights|speed-insights)\//.test(target.pathname);
      void (blocked ? request.abort() : request.continue());
    });

    await page.setViewport({ width, height: 1400 });
    await beforeNavigate?.(page);
    await page.goto(url, { waitUntil: "networkidle0" });
    if (waitForSelector) await page.waitForSelector(waitForSelector);
    // 폰트 로드 후 다시 나눈 페이지가 화면에 반영될 때까지 기다림
    await page.evaluate(() =>
      document.fonts.ready.then(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(resolve)),
          ),
      ),
    );
    if (title) {
      await page.evaluate((value) => {
        document.title = value;
      }, title);
    }

    return await page.pdf({ preferCSSPageSize: true, printBackground: true });
  } finally {
    await browser.close();
  }
}

// 인앱 브라우저는 다운로드를 처리하지 못하는 경우가 있어 바로 열고, 저장할 때 쓸 파일 이름만 지정
export function inlinePdfDisposition(filename: string, fallback: string) {
  // RFC 5987: encodeURIComponent가 남겨 두는 ' ( ) * 도 인코딩
  const encoded = encodeURIComponent(filename).replace(
    /['()*]/g,
    (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`,
  );
  return `inline; filename="${fallback}"; filename*=UTF-8''${encoded}`;
}
