import { describe, expect, it } from "vitest";
import { categoryOptions, dialogFilterCount, exploreHref, hasActiveFilter, parseExploreQuery } from "./exploreFilters";

const parse = (query: string) => parseExploreQuery(new URLSearchParams(query));

describe("parseExploreQuery (주소 쿼리 → 필터)", () => {
  it("쿼리가 비어 있으면 모든 필터가 비어 있다", () => {
    const state = parse("");
    expect(state.filters).toEqual({
      q: undefined,
      theme: undefined,
      area: undefined,
      category: undefined,
      indoor: undefined,
    });
    expect(state.isMap).toBe(false);
    expect(hasActiveFilter(state.filters)).toBe(false);
  });
  it("값이 있는 항목을 필터로 옮긴다", () => {
    const state = parse("q=폭포&theme=바다&area=서귀포시&category=관광지");
    expect(state.filters).toMatchObject({ q: "폭포", theme: "바다", area: "서귀포시", category: "관광지" });
    expect(hasActiveFilter(state.filters)).toBe(true);
  });
  it("빈 값(q=)은 undefined 로 취급한다", () => {
    expect(parse("q=&area=").filters.q).toBeUndefined();
    expect(parse("q=&area=").filters.area).toBeUndefined();
  });
  it('indoor: "true" → true, "false" → false, "" 또는 없음 → undefined', () => {
    expect(parse("indoor=true").filters.indoor).toBe(true);
    expect(parse("indoor=false").filters.indoor).toBe(false);
    expect(parse("indoor=").filters.indoor).toBeUndefined();
    expect(parse("").filters.indoor).toBeUndefined();
  });
  it("view=map 이면 지도 보기", () => {
    expect(parse("view=map").isMap).toBe(true);
    expect(parse("view=list").isMap).toBe(false);
  });
  it("view=3d 이면 3D 지도 보기", () => {
    expect(parse("view=3d").view).toBe("3d");
    expect(parse("view=3d").isMap).toBe(false);
    expect(parse("view=map").view).toBe("map");
    expect(parse("view=fantasy").view).toBe("fantasy");
    expect(parse("view=아무거나").view).toBe("");
  });
  it("view 는 필터가 아니므로 hasActiveFilter 에 영향이 없다", () => {
    expect(hasActiveFilter(parse("view=map").filters)).toBe(false);
  });
});

describe("categoryOptions (분류 드롭다운의 선택지)", () => {
  it("여행지 분류 뒤에 편의 시설 분류를 잇는다", () => {
    expect(categoryOptions({ themes: [], areas: [], categories: ["관광지"], place_categories: ["숙소", "약국"] })).toEqual([
      "관광지",
      "숙소",
      "약국",
    ]);
  });
  it("추천 식당 분류를 맨 뒤에 잇는다", () => {
    expect(
      categoryOptions({ themes: [], areas: [], categories: ["관광지"], place_categories: ["약국"], food_categories: ["한식", "카페"] }),
    ).toEqual(["관광지", "약국", "한식", "카페"]);
  });
  it("편의 시설 분류가 없는 옛 서버여도 동작한다", () => {
    expect(categoryOptions({ themes: [], areas: [], categories: ["관광지"] })).toEqual(["관광지"]);
    expect(categoryOptions(null)).toEqual([]);
  });
});

describe("exploreHref (바뀐 값으로 다음 주소 만들기)", () => {
  it("바뀐 값만 덮어쓰고 나머지는 유지한다", () => {
    const state = parse("q=폭포&area=동부");
    expect(exploreHref("/explore", state, { theme: "바다" })).toBe(
      "/explore?q=%ED%8F%AD%ED%8F%AC&theme=%EB%B0%94%EB%8B%A4&area=%EB%8F%99%EB%B6%80",
    );
  });
  it("값을 빈 문자열로 바꾸면 그 항목이 주소에서 빠진다", () => {
    expect(exploreHref("/explore", parse("area=동부"), { area: "" })).toBe("/explore");
  });
  it("지도 보기(view=map)는 다른 필터를 바꿔도 유지된다", () => {
    const href = exploreHref("/explore", parse("view=map"), { indoor: "true" });
    expect(href).toBe("/explore?indoor=true&view=map");
  });
  it("view 를 빈 값으로 바꾸면 목록 보기로 돌아간다", () => {
    expect(exploreHref("/explore", parse("view=map"), { view: "" })).toBe("/explore");
  });
  it("indoor 는 글자 그대로 유지한다", () => {
    expect(exploreHref("/explore", parse("indoor=false"), { q: "a" })).toBe("/explore?q=a&indoor=false");
  });
});

describe("dialogFilterCount (필터 버튼의 숫자)", () => {
  it("필터 창의 항목(지역 · 분류 · 실내/실외)만 센다", () => {
    expect(dialogFilterCount(parse(""))).toBe(0);
    expect(dialogFilterCount(parse("area=서귀포시"))).toBe(1);
    expect(dialogFilterCount(parse("area=서귀포시&category=약국&indoor=false"))).toBe(3);
  });
  it("검색어 · 테마 · 보는 방식은 세지 않는다", () => {
    expect(dialogFilterCount(parse("q=폭포&theme=바다&view=map"))).toBe(0);
  });
});
