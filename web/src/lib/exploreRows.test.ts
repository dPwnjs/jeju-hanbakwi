import { describe, expect, it } from "vitest";
import { isBrowseHome, parseExploreQuery } from "./exploreFilters";
import { exploreRows } from "./exploreRows";
import type { Meta } from "./types";

const META: Meta = { themes: ["바다", "오름", "숲"], areas: ["제주시", "서귀포시"], categories: ["관광지"] };

describe("exploreRows (탐색 첫 화면 가로줄)", () => {
  it("meta 가 없으면 줄이 없다", () => {
    expect(exploreRows(null)).toEqual([]);
  });
  it("지역마다 한 줄 → 실내 한 줄 → 앞쪽 테마 두 줄 순서다", () => {
    expect(exploreRows(META).map((r) => r.key)).toEqual(["area:제주시", "area:서귀포시", "indoor", "theme:바다", "theme:오름"]);
  });
  it("줄의 필터는 탐색 주소를 읽는 규칙과 같다(실내는 불리언 true)", () => {
    const [jeju, , indoor] = exploreRows(META);
    expect(jeju.params).toMatchObject({ area: "제주시", theme: undefined });
    expect(indoor.params.indoor).toBe(true);
  });
  it("모두 보기 주소는 그 줄의 쿼리를 그대로 붙인다", () => {
    const rows = exploreRows(META);
    expect(rows[2].href).toBe("/explore?indoor=true");
    expect(rows[3].href).toBe(`/explore?theme=${encodeURIComponent("바다")}`);
  });
  it("테마 줄 개수를 바꿀 수 있다", () => {
    expect(exploreRows(META, 0).some((r) => r.key.startsWith("theme:"))).toBe(false);
  });
});

describe("isBrowseHome (첫 화면 ↔ 결과 화면)", () => {
  const at = (query: string) => isBrowseHome(parseExploreQuery(new URLSearchParams(query)));
  it("아무것도 고르지 않은 목록 보기면 첫 화면", () => {
    expect(at("")).toBe(true);
  });
  it("검색어 · 테마 · 지역 · 실내 중 하나라도 있으면 결과 화면", () => {
    for (const query of ["q=폭포", "theme=바다", "area=동부", "indoor=false", "category=쇼핑"]) expect(at(query)).toBe(false);
  });
  it("지도 · 3D · 판타지 보기도 결과 화면(지도에는 전체 핀을 찍음)", () => {
    expect(at("view=map")).toBe(false);
    expect(at("view=3d")).toBe(false);
  });
});
