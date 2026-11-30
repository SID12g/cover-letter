"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

export interface DocumentBlock {
  key: string;
  node: ReactNode;
  /** 같은 페이지에서 앞 블록과의 간격(pt). 페이지의 첫 블록이면 적용하지 않음 */
  gap: number;
  /** 실제 높이를 재기 전에 페이지를 나눌 때 쓸 예상 높이(pt) */
  estimate: number;
}

// A4 210mm × 297mm를 px·pt로 환산한 값 (화면 배율과 관계없이 측정값을 pt로 바꾸는 기준)
const PAGE_WIDTH_PX = 793.7;
const PAGE_HEIGHT_PT = 841.89;
// 본문은 위에서 48pt부터 시작하고, 푸터 구분선(787pt)과 최소 48pt 떨어지도록 함
const CONTENT_MAX_HEIGHT_PT = 787 - 48 - 48;

function paginate(blocks: DocumentBlock[], heights: number[]): number[][] {
  const pages: number[][] = [];
  let page: number[] = [];
  let used = 0;

  blocks.forEach((block, i) => {
    const gap = page.length > 0 ? block.gap : 0;
    const needed = gap + heights[i];

    if (page.length > 0 && used + needed > CONTENT_MAX_HEIGHT_PT) {
      pages.push(page);
      page = [i];
      used = heights[i];
      return;
    }

    page.push(i);
    used += needed;
  });

  if (page.length > 0) pages.push(page);
  return pages;
}

function paginateByEstimate(blocks: DocumentBlock[]): number[][] {
  return paginate(
    blocks,
    blocks.map((block) => block.estimate),
  );
}

function isSameLayout(a: number[][], b: number[][]): boolean {
  return (
    a.length === b.length &&
    a.every((page, i) => page.join() === b[i].join())
  );
}

// 블록을 A4 페이지에 나눠 담아 보여주고, 인쇄하면 페이지마다 한 장씩 나옴
export default function A4Document({
  blocks,
  footerLabel,
  footerHref,
}: {
  blocks: DocumentBlock[];
  /** 바닥글 왼쪽 글자 (비어 있으면 쪽 번호만 표시) */
  footerLabel?: string;
  /** 있으면 바닥글 왼쪽 글자를 이 주소로 연결 */
  footerHref?: string;
}) {
  const [measuredPages, setPages] = useState(() => paginateByEstimate(blocks));
  // 편집 중에 블록 수가 바뀌면, 다시 재기 전까지는 예상 높이로 나눠 모든 블록이 그려지게 함
  // (이전 배치를 그대로 쓰면 새 블록은 그려지지 않아 잴 수 없고, 사라진 블록은 없는 번호를 가리킴)
  const pages =
    measuredPages.flat().length === blocks.length
      ? measuredPages
      : paginateByEstimate(blocks);
  const rootRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLElement>(null);
  const blockRefs = useRef<(HTMLDivElement | null)[]>([]);

  // 실제 렌더링된 높이로 다시 나눔 (폰트가 늦게 로드되면 한 번 더)
  useLayoutEffect(() => {
    let active = true;

    const measure = () => {
      const page = pageRef.current;
      if (!active || !page) return;

      // 화면에 맞춰 축소(zoom)되어 있어도 같은 비율로 줄어들므로 페이지 높이를 기준으로 pt 환산
      const ptPerPx = PAGE_HEIGHT_PT / page.getBoundingClientRect().height;
      const heights = blocks.map(
        (_, i) =>
          (blockRefs.current[i]?.getBoundingClientRect().height ?? 0) *
          ptPerPx,
      );
      const next = paginate(blocks, heights);
      setPages((prev) => (isSameLayout(prev, next) ? prev : next));
    };

    measure();
    document.fonts.ready.then(measure);
    return () => {
      active = false;
    };
  }, [blocks]);

  // 부모 요소 폭보다 A4가 넓으면 전체를 그 폭에 맞게 축소 (인쇄할 때는 print:[zoom:1]로 축소하지 않음)
  useLayoutEffect(() => {
    const root = rootRef.current;
    const parent = root?.parentElement;
    if (!root || !parent) return;

    const fit = () => {
      const style = getComputedStyle(parent);
      const width =
        parent.clientWidth -
        parseFloat(style.paddingLeft) -
        parseFloat(style.paddingRight);
      root.style.setProperty(
        "--page-zoom",
        String(Math.min(1, width / PAGE_WIDTH_PX)),
      );
    };

    fit();
    // 배율이 바뀌면 부모 높이도 바뀌므로, 같은 프레임에 알림이 다시 쌓이지 않도록 다음 프레임에 적용
    let frame = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(fit);
    });
    observer.observe(parent);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className="flex flex-col items-center gap-6 [zoom:var(--page-zoom,1)] print:block print:[zoom:1]"
    >
      {pages.map((indices, pageIndex) => (
        <article
          key={pageIndex}
          ref={pageIndex === 0 ? pageRef : undefined}
          className="relative h-[297mm] w-[210mm] shrink-0 overflow-hidden bg-white text-black shadow-[0_0_0_1px_rgb(0_0_0/0.04),0_8px_24px_rgb(0_0_0/0.06)] [print-color-adjust:exact] print:break-after-page print:shadow-none print:last:break-after-auto"
        >
          <div className="absolute top-[48pt] left-[48pt] flex w-[499pt] flex-col">
            {indices.map((i, position) => (
              <div
                key={blocks[i].key}
                ref={(el) => {
                  blockRefs.current[i] = el;
                }}
                style={{ marginTop: position === 0 ? 0 : `${blocks[i].gap}pt` }}
              >
                {blocks[i].node}
              </div>
            ))}
          </div>

          <footer className="absolute top-[787pt] left-[48pt] flex w-[499pt] flex-col gap-[6pt]">
            {/* 1pt(1.333px)처럼 소수 px 두께는 위치에 따라 1px·2px로 반올림되어 두께가 달라 보이므로 1px로 고정 */}
            <span aria-hidden="true" className="h-px bg-[#d3d3d3]" />
            <div className="flex items-center justify-between gap-[12pt] text-[8pt] leading-none tracking-[-0.08pt] whitespace-nowrap text-[#666]">
              {/* 길면 말줄임표로 줄여 쪽 번호와 겹치지 않게 함 (위아래 여백은 잘리지 않도록 글자 아래쪽 공간을 확보) */}
              {footerLabel &&
                (footerHref ? (
                  <a
                    href={footerHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="-my-[0.3em] min-w-0 truncate py-[0.3em] font-medium underline-offset-2 hover:underline"
                  >
                    {footerLabel}
                  </a>
                ) : (
                  <p className="-my-[0.3em] min-w-0 truncate py-[0.3em] font-medium">
                    {footerLabel}
                  </p>
                ))}
              <p className="ml-auto shrink-0 font-semibold">
                {pageIndex + 1}/{pages.length}
              </p>
            </div>
          </footer>
        </article>
      ))}
    </div>
  );
}
