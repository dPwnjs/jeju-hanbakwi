"use client";

// 이 파일이 하는 일: 옆으로 넘기는 줄(테마 줄 · 가로줄 카드)이 왼쪽·오른쪽으로 더 넘길 것이 남았는지 알려 주는 훅.
// 화살표 버튼을 끝에서는 숨기거나 흐리게 하는 데 씁니다. slide(1) / slide(-1) 로 한 화면의 일부만큼 넘깁니다.
import { useEffect, useRef, useState } from "react";

export type Edges = { left: boolean; right: boolean };

// 4px 여유: 소수점 픽셀 때문에 끝에서도 1px 남는 경우가 있습니다.
function readEdges(el: HTMLElement): Edges {
  return { left: el.scrollLeft > 4, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 };
}

/**
 * ratio: 화살표 한 번에 보이는 폭의 몇 배를 넘길지(테마 줄은 0.6, 카드 줄은 거의 한 화면).
 * contentKey: 안의 내용이 바뀌면(카드가 늦게 도착 등) 다시 재도록 바꿔 주는 값. 줄의 크기는 그대로라 ResizeObserver 가 모릅니다.
 */
export function useScrollEdges<T extends HTMLElement>(ratio = 0.6, contentKey?: unknown) {
  const ref = useRef<T>(null);
  const [edges, setEdges] = useState<Edges>({ left: false, right: false });

  // 창 크기가 바뀌거나 내용이 바뀌면 다시 잽니다.
  // ResizeObserver 는 처음 붙일 때도 한 번 불러 주므로 첫 값도 여기서 정해집니다.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setEdges(readEdges(el));
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    el.addEventListener("scroll", measure, { passive: true });
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", measure);
    };
  }, [contentKey]);

  const slide = (direction: 1 | -1) => {
    const el = ref.current;
    el?.scrollBy({ left: direction * el.clientWidth * ratio, behavior: "smooth" });
  };

  return { ref, edges, slide };
}
