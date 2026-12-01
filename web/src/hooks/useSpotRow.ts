"use client";

// 이 파일이 하는 일: 탐색 첫 화면의 가로줄 하나에 넣을 관광지 몇 곳을 불러오는 훅.
// 가로줄은 "맛보기"라서 커서로 이어 받지 않고 첫 묶음만 받습니다. 더 보고 싶으면 "모두 보기"로 결과 화면에 갑니다.
import { useCallback } from "react";
import { getSpots } from "@/lib/api";
import { filtersKey } from "@/lib/exploreFilters";
import type { SpotsParams } from "@/lib/types";
import { useAsync } from "./useAsync";

export const ROW_SIZE = 10;

export function useSpotRow(params: SpotsParams) {
  // params 객체가 새로 만들어져도 조건이 같으면 다시 부르지 않도록, 글자로 만든 열쇠로 비교합니다.
  const key = filtersKey(params);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- key 가 params 의 내용을 대신합니다
  const load = useCallback(() => getSpots({ ...params, size: ROW_SIZE }), [key]);
  return useAsync(load);
}
