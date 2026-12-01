// 탐색 첫 화면의 "가로줄" 목록을 정하는 순수 함수입니다. (숙소 예약 앱 첫 화면의 "○○ 인기 숙소 >" 줄처럼)
// 줄마다 탐색 주소에 붙일 쿼리(query)를 하나 정하고, 서버에 보낼 필터는 그 쿼리를 탐색 화면과 같은 규칙으로 읽어 만듭니다.
// → "모두 보기"를 눌러 열리는 결과 화면과 가로줄에 보이는 곳이 언제나 같은 조건입니다.
import { parseExploreQuery } from "./exploreFilters";
import { buildQuery } from "./format";
import type { Meta, SpotsParams } from "./types";

export type ExploreRow = {
  key: string;
  title: string;
  /** 탐색 주소에 붙일 쿼리. 예: { area: "제주시" } */
  query: Record<string, string>;
  /** 서버(/spots)에 보낼 필터 */
  params: SpotsParams;
  /** "모두 보기" 주소 */
  href: string;
};

/** 지역 줄 뒤에 테마 줄을 몇 개 붙일지. 줄마다 서버를 한 번씩 부르므로 너무 늘리지 않습니다. */
export const THEME_ROW_COUNT = 2;

function row(key: string, title: string, query: Record<string, string>): ExploreRow {
  return {
    key,
    title,
    query,
    params: parseExploreQuery(new URLSearchParams(query)).filters,
    href: `/explore${buildQuery(query)}`,
  };
}

/** 지역마다 한 줄 → "비 와도 좋은 실내" 한 줄 → 앞쪽 테마 몇 줄. meta 가 아직 없으면 빈 목록. */
export function exploreRows(meta: Meta | null, themeCount = THEME_ROW_COUNT): ExploreRow[] {
  if (!meta) return [];
  return [
    ...meta.areas.map((area) => row(`area:${area}`, `${area} 둘러보기`, { area })),
    row("indoor", "비 와도 좋은 실내 여행지", { indoor: "true" }),
    ...meta.themes.slice(0, themeCount).map((theme) => row(`theme:${theme}`, `${theme} 테마 여행지`, { theme })),
  ];
}
