"use client";

// 탐색 화면의 칸 나뉜 검색 알약. 숙소 예약 앱의 "여행지 | 날짜 | 인원 (🔍)" 검색창 배치를 참고했습니다.
// 우리 것은 [검색어 | 지역 | 테마 | 실내·실외 (🔍)] 네 칸입니다. 고르는 동안에는 이 안에서만 들고 있다가,
// 검색 단추(또는 엔터)를 눌러야 주소에 반영합니다. 칸을 바꿀 때마다 목록을 다시 불러오지 않기 위해서입니다.
// 넓은 화면은 한 줄 알약, 폰은 두 줄 카드(검색어 한 줄 + 고르는 칸 셋)로 보입니다.
import { useState } from "react";
import { Search } from "lucide-react";
import type { Meta } from "@/lib/types";

export type PillValues = { q: string; area: string; theme: string; indoor: string };

type Props = { meta: Meta | null; initial: PillValues; onSearch: (values: PillValues) => void };

const INDOOR = [
  { label: "상관없음", value: "" },
  { label: "실내", value: "true" },
  { label: "실외", value: "false" },
];

// 칸 하나: 위에 작은 이름, 아래에 입력. label 로 감싸 칸 어디를 눌러도 입력으로 초점이 갑니다. 폰은 세 칸이 한 줄이라 옆 여백을 줄입니다.
// (고르는 칸은 감싼 글자에 고른 값까지 섞여 읽히므로 aria-label 로 이름을 따로 줍니다)
const segment =
  "flex min-w-0 flex-col justify-center rounded-pill px-3 py-2 md:px-5 transition-colors hover:bg-sand focus-within:bg-sand md:flex-1";
const segmentLabel = "text-xs font-semibold text-ink";
const control = "w-full min-w-0 bg-transparent text-sm text-ink outline-none placeholder:text-muted";

export function SearchPill({ meta, initial, onSearch }: Props) {
  const [values, setValues] = useState(initial);
  const set = (changes: Partial<PillValues>) => setValues((old) => ({ ...old, ...changes }));

  return (
    <form
      role="search"
      aria-label="여행지 찾기"
      onSubmit={(event) => {
        event.preventDefault(); // 페이지가 새로고침되지 않게 막기
        onSearch({ ...values, q: values.q.trim() });
      }}
      className="grid grid-cols-3 gap-y-1 rounded-card border border-line bg-surface p-1.5 shadow-sm md:flex md:items-center md:gap-0 md:rounded-pill"
    >
      <label className={`${segment} col-span-3 md:flex-[1.4]`}>
        <span className={segmentLabel}>검색어</span>
        <input
          type="search"
          value={values.q}
          onChange={(event) => set({ q: event.target.value })}
          placeholder="관광지 이름이나 키워드"
          aria-label="검색어"
          className={control}
        />
      </label>
      <Divider />
      <label className={segment}>
        <span className={segmentLabel}>지역</span>
        <select aria-label="지역" value={values.area} onChange={(event) => set({ area: event.target.value })} disabled={!meta} className={control}>
          <option value="">전체 지역</option>
          {meta?.areas.map((area) => (
            <option key={area}>{area}</option>
          ))}
        </select>
      </label>
      <Divider />
      <label className={segment}>
        <span className={segmentLabel}>테마</span>
        <select aria-label="테마" value={values.theme} onChange={(event) => set({ theme: event.target.value })} disabled={!meta} className={control}>
          <option value="">모든 테마</option>
          {meta?.themes.map((theme) => (
            <option key={theme}>{theme}</option>
          ))}
        </select>
      </label>
      <Divider />
      <label className={segment}>
        <span className={segmentLabel}>실내 · 실외</span>
        <select aria-label="실내 · 실외" value={values.indoor} onChange={(event) => set({ indoor: event.target.value })} className={control}>
          {INDOOR.map((option) => (
            <option key={option.label} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      <button
        type="submit"
        className="col-span-3 mt-1 inline-flex h-12 items-center justify-center gap-2 rounded-pill bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-primary-dark md:mt-0 md:ml-1 md:w-12 md:shrink-0 md:px-0 lg:w-auto lg:px-5"
      >
        <Search size={18} aria-hidden="true" />
        {/* 중간 폭(md)에서는 동그란 단추에 아이콘만, 그 밖에는 글자도 보입니다 */}
        <span className="md:sr-only lg:not-sr-only">검색</span>
      </button>
    </form>
  );
}

// 넓은 화면에서 칸 사이의 짧은 세로선. 폰(두 줄 카드)에서는 숨깁니다.
function Divider() {
  return <span aria-hidden="true" className="hidden h-8 w-px shrink-0 bg-line md:block" />;
}
