import { describe, expect, it } from "vitest";
import {
  CARD_TEXT,
  MAX_CARDS,
  areaName,
  cardsHref,
  escapeXml,
  googleMapsUrl,
  isSeogwipo,
  parseIds,
  parseLang,
  toKml,
} from "./placeCards";
import type { Spot } from "./types";

const spot = (over: Partial<Spot> = {}): Spot => ({
  id: 1,
  title: "정방폭포",
  category: "관광지",
  area: "서귀포시",
  address: "제주특별자치도 서귀포시 칠십리로214번길 37",
  lat: 33.2449,
  lng: 126.5717,
  image_url: null,
  image_credit: null,
  image_source_url: null,
  overview: "",
  one_liner: "바다로 떨어지는 폭포",
  theme_tags: [],
  indoor: false,
  ...over,
});

describe("parseIds (주소의 ids → 번호 목록)", () => {
  it("숫자만 골라 순서를 지키고 겹치는 것은 뺀다", () => {
    expect(parseIds("3, 1,3,abc,-2,0,1.5")).toEqual([3, 1]);
  });
  it("비었거나 없으면 빈 목록", () => {
    expect(parseIds(null)).toEqual([]);
    expect(parseIds("")).toEqual([]);
  });
  it(`${MAX_CARDS}개까지만 받는다`, () => {
    const many = Array.from({ length: 30 }, (_, i) => i + 1).join(",");
    expect(parseIds(many)).toHaveLength(MAX_CARDS);
  });
});

describe("parseLang · cardsHref", () => {
  it("모르는 말은 영어", () => {
    expect(parseLang("zh-TW")).toBe("zh-TW");
    expect(parseLang("ko")).toBe("en");
    expect(parseLang(null)).toBe("en");
  });
  it("영어(기본값)는 주소에서 빼고, 목록이 비면 ids 도 뺀다", () => {
    expect(cardsHref("/cards", [3, 1], "en")).toBe("/cards?ids=3%2C1");
    expect(cardsHref("/cards", [3], "ja")).toBe("/cards?ids=3&lang=ja");
    expect(cardsHref("/cards", [], "en")).toBe("/cards");
  });
});

describe("googleMapsUrl", () => {
  it("좌표가 있으면 좌표로 연다", () => {
    expect(googleMapsUrl(spot())).toBe("https://www.google.com/maps/search/?api=1&query=33.2449%2C126.5717");
  });
  it("좌표가 없으면 우리말 이름 + 주소로 검색한다", () => {
    const url = googleMapsUrl(spot({ lat: null, lng: null, address: "서귀포시" }));
    expect(decodeURIComponent(url.split("query=")[1])).toBe("정방폭포 서귀포시");
  });
});

describe("toKml (구글 마이맵 가져오기 파일)", () => {
  it("좌표를 경도,위도 순서로 적고 목록 이름을 넣는다", () => {
    const { kml, skipped } = toKml([spot()], "My Jeju");
    expect(kml).toContain("<name>My Jeju</name>");
    expect(kml).toContain("<coordinates>126.5717,33.2449,0</coordinates>");
    expect(kml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(skipped).toBe(0);
  });
  it("좌표 없는 곳은 빼고 그 개수를 돌려준다", () => {
    const { kml, skipped } = toKml([spot(), spot({ id: 2, title: "위치 없음", lat: null, lng: null })], "x");
    expect(kml).not.toContain("위치 없음");
    expect(skipped).toBe(1);
  });
  it("이름의 특수 글자를 바꿔 써서 파일이 깨지지 않는다", () => {
    expect(escapeXml(`A&B <"c">'`)).toBe("A&amp;B &lt;&quot;c&quot;&gt;&apos;");
    expect(toKml([spot({ title: "카페 & 바" })], "t").kml).toContain("<name>카페 &amp; 바</name>");
  });
});

describe("areaName · isSeogwipo · CARD_TEXT", () => {
  it("지역 이름을 고른 말로, 모르는 지역은 그대로", () => {
    expect(areaName("서귀포시", "zh-TW")).toBe("西歸浦市");
    expect(areaName("우도", "en")).toBe("우도");
  });
  it("서귀포는 지역 이름이나 주소로 알아본다", () => {
    expect(isSeogwipo(spot())).toBe(true);
    expect(isSeogwipo(spot({ area: "동부", address: "제주특별자치도 서귀포시 성산읍" }))).toBe(true);
    expect(isSeogwipo(spot({ area: "제주시", address: "제주특별자치도 제주시 애월읍" }))).toBe(false);
  });
  it("네 말 모두 같은 항목과 같은 단계 수를 갖는다", () => {
    const keys = Object.keys(CARD_TEXT.en).sort();
    for (const text of Object.values(CARD_TEXT)) {
      expect(Object.keys(text).sort()).toEqual(keys);
      expect(text.steps).toHaveLength(CARD_TEXT.en.steps.length);
    }
  });
});
