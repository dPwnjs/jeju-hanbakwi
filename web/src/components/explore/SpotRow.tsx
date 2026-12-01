"use client";

// 탐색 첫 화면의 가로줄 하나: 제목 · "모두 보기" · 넘김 화살표 + 옆으로 넘기는 사진 카드.
// 숙소 예약 앱 첫 화면의 "○○ 인기 숙소 >" 줄 배치를 참고했습니다.
// 불러오는 중에는 회색 자리 카드를, 실패하면 줄 안에 짧은 안내와 "다시 시도"를 보여 줍니다. 결과가 없는 줄은 통째로 숨깁니다.
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useScrollEdges } from "@/hooks/useScrollEdges";
import { ROW_SIZE, useSpotRow } from "@/hooks/useSpotRow";
import type { ExploreRow } from "@/lib/exploreRows";
import { SpotTile } from "./SpotTile";

// 카드 폭: 폰은 한 장 반이 보이게(옆에 더 있다는 걸 알 수 있게), 넓어질수록 여러 장.
const tileWidth = "w-[68%] shrink-0 snap-start sm:w-[42%] md:w-[30%] lg:w-[23%] xl:w-[18.5%]";

export function SpotRow({ row }: { row: ExploreRow }) {
  const { data, error, loading, reload } = useSpotRow(row.params);
  const { ref, edges, slide } = useScrollEdges<HTMLDivElement>(0.9, data);
  const titleId = `row-${row.key}`;

  if (!loading && !error && data?.items.length === 0) return null;

  return (
    <section aria-labelledby={titleId} className="space-y-3">
      <div className="flex items-center gap-3">
        <h2 id={titleId} className="text-lg font-bold md:text-xl">
          <Link href={row.href} className="inline-flex items-center gap-1 hover:underline">
            {row.title}
            <ChevronRight size={20} aria-hidden="true" />
          </Link>
        </h2>
        {data?.total != null && <span className="text-sm text-muted">{data.total}곳</span>}
        {/* 넓은 화면에서만 화살표. 폰은 손가락으로 넘깁니다. 끝에 닿으면 흐리게 합니다. */}
        <div className="ml-auto hidden gap-2 md:flex">
          <ArrowButton direction={-1} disabled={!edges.left} onClick={() => slide(-1)} />
          <ArrowButton direction={1} disabled={!edges.right} onClick={() => slide(1)} />
        </div>
      </div>

      {loading && (
        <span role="status" className="sr-only">
          {row.title} 불러오는 중
        </span>
      )}
      {error ? (
        <div role="alert" className="flex items-center gap-3 rounded-card border border-line bg-surface px-4 py-6 text-sm">
          <span className="text-muted">이 줄을 불러오지 못했어요.</span>
          <button type="button" onClick={reload} className="font-semibold underline">
            다시 시도
          </button>
        </div>
      ) : (
        <div
          ref={ref}
          className="-mx-4 snap-x snap-mandatory overflow-x-auto scroll-px-4 px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <div className="flex gap-4">
            {loading || !data
              ? // 불러오는 중: 회색 자리 카드. 화면 읽기 프로그램에는 글로 알립니다.
                Array.from({ length: 5 }, (_, i) => <Placeholder key={i} />)
              : data.items.map((spot) => (
                  <div key={spot.id} className={tileWidth}>
                    <SpotTile spot={spot} />
                  </div>
                ))}
            {/* 맛보기보다 더 있으면 줄 끝에 "모두 보기" 카드 */}
            {data && data.total !== null && data.total > ROW_SIZE && (
              <Link
                href={row.href}
                className={`${tileWidth} flex aspect-square flex-col items-center justify-center gap-2 rounded-card border border-line bg-surface text-sm font-semibold transition-colors hover:border-ink`}
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-pill border border-line">
                  <ChevronRight size={18} aria-hidden="true" />
                </span>
                {data.total}곳 모두 보기
              </Link>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

function ArrowButton({ direction, disabled, onClick }: { direction: 1 | -1; disabled: boolean; onClick: () => void }) {
  const Icon = direction === 1 ? ChevronRight : ChevronLeft;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={direction === 1 ? "다음 장소 보기" : "앞 장소 보기"}
      className="flex h-8 w-8 items-center justify-center rounded-pill border border-line bg-surface transition-shadow hover:shadow-md disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:shadow-none"
    >
      <Icon size={16} aria-hidden="true" />
    </button>
  );
}

// 불러오는 동안의 회색 자리 카드(사진 + 글 두 줄 모양)
function Placeholder() {
  return (
    <div aria-hidden="true" className={`${tileWidth} space-y-2.5`}>
      <div className="aspect-square animate-pulse rounded-card bg-line" />
      <div className="h-4 w-3/4 animate-pulse rounded-pill bg-line" />
      <div className="h-3 w-1/2 animate-pulse rounded-pill bg-line" />
    </div>
  );
}
