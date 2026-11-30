import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  // PDF 생성 함수에 서버리스용 Chromium 바이너리를 포함 (경로를 동적으로 읽어 자동 추적되지 않음)
  outputFileTracingIncludes: {
    "/*/pdf": ["./node_modules/@sparticuz/chromium/bin/**/*"],
  },
};

export default nextConfig;
