"use client";

import dynamic from "next/dynamic";

// 작성 중인 내용은 이 브라우저(localStorage)에만 있으므로 서버에서 미리 그리지 않음
// (서버에서 기본 틀로 그리면 저장된 내용과 달라 하이드레이션이 어긋남)
const CoverLetterGenerator = dynamic(() => import("@/components/CoverLetterEditor"), {
  ssr: false,
});

export default CoverLetterGenerator;
