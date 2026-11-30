// A4(595×842pt) 기준으로 pt 단위를 그대로 써서, 인쇄하면 실제 크기와 같게 나옴

export function DocumentDate({ children }: { children: string }) {
  return (
    <p className="text-[10pt] leading-none font-medium tracking-[-0.1pt] text-[#666]">
      {children}
    </p>
  );
}

export function DocumentTitle({ children }: { children: string }) {
  return (
    <h1 className="text-[20pt] leading-none font-semibold tracking-[-0.2pt] break-keep text-black">
      {children}
    </h1>
  );
}

// 긴 글이라 줄 간격을 넓히고, 음수 margin으로 한 줄일 때 높이는 leading-none과 같게 맞춤
export function DocumentParagraph({ children }: { children: string }) {
  return (
    <div className="flex flex-col">
      <p className="-my-[0.35em] text-[10pt] leading-[1.7] font-medium tracking-[-0.1pt] break-keep text-black">
        {children}
      </p>
    </div>
  );
}

// 맨 끝 서명 ("홍길동 드림", 영어는 "Sincerely," 다음 줄에 이름)
// 맺음말과 이름이 다른 페이지로 갈라지지 않도록 한 블록으로 묶고, 줄 간격은 본문(10pt × 1.7)과 맞춤
export function DocumentSignature({
  closing,
  children,
}: {
  closing?: string | null;
  children: string;
}) {
  return (
    <div className="flex flex-col gap-[7pt] text-[10pt] leading-none tracking-[-0.1pt] break-keep text-black">
      {closing && <p className="font-medium">{closing}</p>}
      <p className="font-semibold">{children}</p>
    </div>
  );
}

// 실제 높이를 재기 전에 페이지를 나누기 위한 예상 높이(pt)
// 브라우저에서 실제 높이를 다시 재서 페이지를 나누므로 대략적인 값이면 충분함
const CONTENT_WIDTH = 499;

function estimateTextWidth(text: string, fontSize: number): number {
  let em = 0;
  for (const char of text) em += char.charCodeAt(0) >= 0x1100 ? 0.9 : 0.5;
  return em * fontSize;
}

export const estimate = {
  date: 10,
  title: 20,
  signature(hasClosing: boolean): number {
    return hasClosing ? 27 : 10;
  },
  paragraph(text: string): number {
    const lines = Math.max(
      1,
      Math.ceil(estimateTextWidth(text, 10) / CONTENT_WIDTH),
    );
    return lines * 17 - 7;
  },
};
