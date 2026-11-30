import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "../globals.css";
import { pretendard } from "../fonts";
import { locales, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

// Google Tag Manager 컨테이너 (서버에서 PDF를 만들 때는 utils/pdf.ts가 외부 요청을 막아 집계되지 않음)
const GTM_ID = "GTM-KFPNR8GB";

export async function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const lang = (await params).lang as Locale;
  const { title, description } = getDictionary(lang);
  return {
    title,
    description,
    // 직접 쓰는 작성 도구라 검색 결과에는 노출하지 않음
    robots: { index: false, follow: false },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f7f7" },
    { media: "(prefers-color-scheme: dark)", color: "#111111" },
  ],
};

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}>) {
  const lang = (await params).lang as Locale;

  return (
    <html lang={lang} className={`${pretendard.variable} antialiased`}>
      <body>
        <Analytics />
        <SpeedInsights />
        {children}
        <Script
          src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`}
          async
        />
        <Script id="gtm-init">
          {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`}
        </Script>
      </body>
    </html>
  );
}
