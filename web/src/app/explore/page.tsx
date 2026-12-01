"use client";

// 이 파일이 하는 일: 탐색 화면 조립. 필터 상태는 주소의 쿼리(?q=&theme=&area=&category=&indoor=&view=map|3d|fantasy)와 항상 맞춥니다.
// → 새로고침하거나 주소를 공유해도 같은 화면이 나옵니다. (쿼리 ↔ 필터 변환은 lib/exploreFilters.ts, 검색 상태는 hooks/useSpotSearch.ts)
//
// 배치는 숙소 예약 앱을 참고했습니다(배치와 흐름만, 색 · 문구는 우리 것).
//   위: 칸 나뉜 검색 알약 · 아이콘 테마 줄 · "필터" 버튼 (넓은 화면에서는 내려도 따라옴)
//   검색 전(아무것도 고르지 않음): 지역 · 실내 · 테마별 가로줄 둘러보기 — BrowseHome
//   검색 후: 넓은 화면은 왼쪽 사진 카드 + 오른쪽 따라오는 지도, 좁은 화면은 카드만 두고 아래 "지도 보기" 버튼 — Results
import { Suspense, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { List, Map as MapIcon, SlidersHorizontal } from "lucide-react";
import { FilterDialog } from "@/components/explore/FilterDialog";
import { SearchPill } from "@/components/explore/SearchPill";
import { SpotRow } from "@/components/explore/SpotRow";
import { SpotTile } from "@/components/explore/SpotTile";
import { ThemeBar } from "@/components/explore/ThemeBar";
import { ViewSwitch } from "@/components/explore/ViewSwitch";
import { MoreButton } from "@/components/MoreButton";
import { SpotMap3DView } from "@/components/SpotMap3DView";
import { SpotMapFantasyView } from "@/components/SpotMapFantasyView";
import { SpotMapView } from "@/components/SpotMapView";
import { Empty, ErrorBox, Loading } from "@/components/States";
import { useAsync } from "@/hooks/useAsync";
import { useSpotSearch } from "@/hooks/useSpotSearch";
import { getMeta } from "@/lib/api";
import {
  dialogFilterCount,
  exploreHref,
  hasActiveFilter,
  isBrowseHome,
  parseExploreQuery,
  type ExploreState,
  type ExploreView,
} from "@/lib/exploreFilters";
import { exploreRows } from "@/lib/exploreRows";
import type { Meta } from "@/lib/types";

type Update = (changes: Record<string, string>) => void;

// useSearchParams 를 쓰는 화면은 Suspense 로 감싸야 빌드가 통과합니다.
export default function ExplorePage() {
  return (
    <Suspense fallback={<Loading />}>
      <Explore />
    </Suspense>
  );
}

function Explore() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const meta = useAsync(getMeta);
  const [showFilters, setShowFilters] = useState(false);

  // 주소가 바뀔 때만 필터를 새로 만듭니다(그래야 useSpotSearch 가 쓸데없이 다시 불러오지 않습니다).
  const state = useMemo(() => parseExploreQuery(searchParams), [searchParams]);
  const { q, theme, area, category, indoorText } = state;
  const filterCount = dialogFilterCount(state);

  // 필터를 바꾸면 주소를 바꿉니다. (view 는 그대로 유지)
  const update: Update = (changes) => router.replace(exploreHref(pathname, state, changes), { scroll: false });

  return (
    <div className="space-y-6">
      <h1 className="sr-only">탐색</h1>

      {/* 도구 줄: 넓은 화면(md~)에서는 내려도 머리글(높이 56px = top-14) 바로 아래에 붙어 있습니다.
          폰에서는 검색 알약이 두 줄이라 붙여 두면 화면을 너무 가려서, 함께 올라가게 둡니다.
          main 의 좌우 여백(px-4)과 위 여백(pt-6)을 음수 여백으로 덮어 바탕이 화면 끝까지 닿게 합니다. */}
      <div className="-mx-4 -mt-6 space-y-3 border-b border-line bg-sand/95 px-4 pt-4 backdrop-blur md:sticky md:top-14 md:z-30">
        <div className="mx-auto max-w-4xl">
          {/* key: 주소가 바뀌면(테마 줄 · 필터 지우기 등) 알약도 새로 만들어 칸의 값을 맞춥니다 */}
          <SearchPill
            key={`${q}|${area}|${theme}|${indoorText}`}
            meta={meta.data}
            initial={{ q, area, theme, indoor: indoorText }}
            onSearch={(values) => update({ q: values.q, area: values.area, theme: values.theme, indoor: values.indoor })}
          />
        </div>
        <div className="flex items-center gap-4">
          {meta.data ? (
            <ThemeBar themes={meta.data.themes} selected={theme} onSelect={(t) => update({ theme: t })} />
          ) : (
            <div className="flex-1" />
          )}
          <button
            type="button"
            onClick={() => setShowFilters(true)}
            disabled={!meta.data}
            aria-label={filterCount > 0 ? `필터 (${filterCount}개 적용됨)` : "필터"}
            className="relative mb-2.5 inline-flex min-h-10 shrink-0 items-center gap-2 rounded-pill border border-line bg-surface px-4 text-sm font-semibold transition-colors hover:border-ink disabled:opacity-50"
          >
            <SlidersHorizontal size={16} aria-hidden="true" />
            <span className="hidden sm:inline">필터</span>
            {filterCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-pill bg-ink px-1 text-[11px] text-white">
                {filterCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {isBrowseHome(state) ? (
        <BrowseHome meta={meta.data} metaError={meta.error} onRetryMeta={meta.reload} onView={(v) => update({ view: v })} />
      ) : (
        <Results state={state} update={update} />
      )}

      {showFilters && meta.data && (
        <FilterDialog
          meta={meta.data}
          initial={{ area, category, indoor: indoorText }}
          onClose={() => setShowFilters(false)}
          onApply={(chosen) => {
            update({ area: chosen.area, category: chosen.category, indoor: chosen.indoor });
            setShowFilters(false);
          }}
        />
      )}
    </div>
  );
}

// ---------- 검색 전: 가로줄 둘러보기 ----------

type BrowseProps = { meta: Meta | null; metaError: string | null; onRetryMeta: () => void; onView: (view: ExploreView) => void };

function BrowseHome({ meta, metaError, onRetryMeta, onView }: BrowseProps) {
  // 줄 목록은 /meta(지역 · 테마 이름)로 정합니다. 줄마다 관광지는 SpotRow 가 따로 불러옵니다.
  const rows = useMemo(() => exploreRows(meta), [meta]);

  if (metaError) return <ErrorBox message={metaError} onRetry={onRetryMeta} />;
  if (!meta) return <Loading />;

  return (
    <div className="space-y-10 pb-16">
      <div className="flex flex-wrap items-center gap-3">
        <p className="font-semibold">어디부터 둘러볼까요?</p>
        <div className="ml-auto">
          {/* 지도 · 3D · 판타지 보기는 전체 관광지를 핀으로 찍는 결과 화면으로 넘어갑니다 */}
          <ViewSwitch value="" onChange={onView} />
        </div>
      </div>
      {rows.map((row) => (
        <SpotRow key={row.key} row={row} />
      ))}
      <MapToggle view="" onToggle={() => onView("map")} />
    </div>
  );
}

// ---------- 검색 후: 카드 + 지도 ----------

function Results({ state, update }: { state: ExploreState; update: Update }) {
  const { view, filters } = state;
  const { list: current, hasMore, loadMore, moreBusy, reload } = useSpotSearch(filters);
  // 마우스를 올린 카드의 번호. 옆 지도에서 그 핀을 강조합니다.
  const [hovered, setHovered] = useState<number | null>(null);
  const hasItems = (current?.items.length ?? 0) > 0;
  const more = <MoreButton hasMore={hasMore} busy={moreBusy} onMore={loadMore} />;

  return (
    <>
      {/* 결과 머리: 몇 곳인지 · 필터 지우기 · 보는 방식 */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        {hasItems && current && (
          // total 은 첫 묶음에서만 오므로 useCursorList 가 기억해 둔 값을 씁니다
          <p className="font-semibold">
            {current.total !== null ? `제주 여행지 ${current.total}곳` : `${current.items.length}곳`}
            {current.total !== null && current.total > current.items.length && (
              <span className="ml-2 text-sm font-normal text-muted">{current.items.length}곳 표시 중</span>
            )}
          </p>
        )}
        {hasActiveFilter(filters) && (
          <button type="button" onClick={() => update({ q: "", theme: "", area: "", category: "", indoor: "" })} className="text-sm text-muted underline">
            필터 지우기
          </button>
        )}
        <div className="ml-auto">
          <ViewSwitch value={view} onChange={(v) => update({ view: v })} />
        </div>
      </div>

      {current === null ? (
        <Loading />
      ) : current.error && current.items.length === 0 ? (
        <ErrorBox message={current.error} onRetry={reload} />
      ) : current.items.length === 0 ? (
        <Empty title="조건에 맞는 장소가 없어요" hint="검색어나 필터를 바꿔 보세요." />
      ) : view === "fantasy" ? (
        <MapPanel more={more} error={current.error}>
          <SpotMapFantasyView spots={current.items} className="h-[65vh] w-full rounded-card border border-line" />
        </MapPanel>
      ) : view === "3d" ? (
        <MapPanel more={more} error={current.error}>
          <SpotMap3DView spots={current.items} className="h-[65vh] w-full rounded-card border border-line" />
        </MapPanel>
      ) : view === "map" ? (
        <MapPanel more={more} error={current.error}>
          <SpotMapView spots={current.items} className="h-[65vh] w-full rounded-card border border-line" />
        </MapPanel>
      ) : (
        // 목록: 넓은 화면(lg, 1024px~)에서는 왼쪽 카드 · 오른쪽 지도로 나눕니다.
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] lg:gap-8">
          <div className="space-y-8">
            <div className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-2">
              {current.items.map((spot) => (
                <SpotTile key={spot.id} spot={spot} onHover={setHovered} />
              ))}
            </div>
            {current.error && <ErrorBox message={current.error} />}
            {/* 다음 묶음이 남았을 때(next_cursor 가 null 이 아닐 때)만 버튼이 보입니다 */}
            {more}
          </div>
          {/* 따라오는 지도: 도구 줄 아래에 붙어, 목록을 내려도 계속 보입니다.
              14.5rem = 머리글(3.5rem) + 도구 줄(검색 알약 · 테마 줄 약 10rem) + 여백 */}
          <div className="hidden lg:block">
            <div className="sticky top-[14.5rem] h-[calc(100vh-16rem)]">
              <SpotMapView spots={current.items} activeId={hovered} className="h-full w-full rounded-card border border-line" />
            </div>
          </div>
        </div>
      )}

      {hasItems && (view === "" || view === "map") && (
        <MapToggle view={view} onToggle={() => update({ view: view === "map" ? "" : "map" })} />
      )}
    </>
  );
}

// 좁은 화면의 "지도 보기 ↔ 목록 보기" 떠 있는 버튼. 아래 탭(폰) 위에 띄웁니다. 넓은 화면은 지도가 이미 옆에 있어 숨깁니다.
function MapToggle({ view, onToggle }: { view: ExploreView; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="fixed bottom-20 left-1/2 z-30 inline-flex -translate-x-1/2 items-center gap-2 rounded-pill bg-ink px-5 py-3 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-105 md:bottom-8 lg:hidden"
    >
      {view === "map" ? <List size={16} aria-hidden="true" /> : <MapIcon size={16} aria-hidden="true" />}
      {view === "map" ? "목록 보기" : "지도 보기"}
    </button>
  );
}

// 지도 · 3D · 판타지 보기 공통 틀: 지도 아래에 오류와 "더 보기"(핀을 더 불러오기)를 둡니다.
function MapPanel({ children, more, error }: { children: React.ReactNode; more: React.ReactNode; error: string | null }) {
  return (
    <div className="space-y-4">
      {children}
      {error && <ErrorBox message={error} />}
      {more}
    </div>
  );
}
