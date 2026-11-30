import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// 한국어는 접두사 없이(/, /pdf) 열고 내부적으로 /ko 아래로 리라이트, 영어는 /en 아래에 그대로 둠
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const segments = pathname.split("/").filter(Boolean);

  if (segments[0] === "ko") {
    const rest = segments.slice(1);
    const url = request.nextUrl.clone();
    url.pathname = rest.length ? `/${rest.join("/")}` : "/";
    return NextResponse.redirect(url);
  }

  if (segments[0] === "en") return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = `/ko${segments.length ? `/${segments.join("/")}` : ""}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|.*\\..*).*)"],
};
