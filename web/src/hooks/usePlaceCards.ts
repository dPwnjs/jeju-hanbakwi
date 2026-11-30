"use client";

// 이 파일이 하는 일: 장소 카드에 담은 번호들(ids)로 관광지를 불러옵니다.
// 링크를 받은 사이에 숨겨지거나 지워진 곳이 있을 수 있어, 하나가 실패해도 나머지 카드는 보여 주고 빠진 개수만 알려 줍니다.
// 모두 실패하면(서버가 꺼졌을 때 등) 오류로 돌려 "다시 시도"를 보여 줍니다.
import { useCallback } from "react";
import { getSpot } from "@/lib/api";
import type { Spot } from "@/lib/types";
import { useAsync } from "./useAsync";

export type PlaceCardsResult = { spots: Spot[]; missing: number };

export function usePlaceCards(ids: number[]) {
  const key = ids.join(","); // 배열은 매번 새로 만들어지므로, 글자로 바꿔 "정말 바뀌었을 때만" 다시 불러옵니다
  const load = useCallback(async (): Promise<PlaceCardsResult> => {
    const wanted = key ? key.split(",").map(Number) : [];
    const results = await Promise.allSettled(wanted.map((id) => getSpot(id)));
    const spots = results.flatMap((result) => (result.status === "fulfilled" ? [result.value] : []));
    const failed = results.find((result) => result.status === "rejected");
    if (wanted.length > 0 && spots.length === 0 && failed) throw failed.reason;
    return { spots, missing: wanted.length - spots.length };
  }, [key]);
  return useAsync(load);
}
