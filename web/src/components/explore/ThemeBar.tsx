"use client";

// 탐색 화면의 테마 줄. 숙소 예약 앱의 "아이콘 + 이름" 카테고리 줄처럼, 고른 테마에만 아래 밑줄을 긋습니다.
// 테마가 많아 한 줄로 옆으로 넘깁니다. 마우스로는 옆으로 넘기기 어려우니, 넓은 화면에서는 양 끝에 화살표 버튼을 둡니다.
import { ChevronLeft, ChevronRight, LayoutGrid } from "lucide-react";
import { useScrollEdges } from "@/hooks/useScrollEdges";
import { themeIcon } from "./themeIcons";

type Props = { themes: string[]; selected: string; onSelect: (theme: string) => void };

export function ThemeBar({ themes, selected, onSelect }: Props) {
  // 넘길 것이 남았는지 재는 일은 가로줄 카드와 같아서 훅으로 나눴습니다.
  const { ref: scroller, edges, slide } = useScrollEdges<HTMLDivElement>(0.6);

  const items = [{ label: "전체", value: "", Icon: LayoutGrid }, ...themes.map((t) => ({ label: t, value: t, Icon: themeIcon(t) }))];

  return (
    <div className="relative min-w-0 flex-1">
      {edges.left && <Arrow side="left" onClick={() => slide(-1)} />}
      <div
        ref={scroller}
        role="group"
        aria-label="테마"
        className="flex gap-7 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map(({ label, value, Icon }) => {
          const active = selected === value;
          return (
            <button
              key={label}
              type="button"
              aria-pressed={active}
              // 이미 고른 테마를 다시 누르면 풀립니다("전체"로)
              onClick={() => onSelect(active ? "" : value)}
              className={`flex shrink-0 flex-col items-center gap-1.5 border-b-2 pb-2.5 pt-1 text-xs font-semibold transition-colors ${
                active ? "border-ink text-ink" : "border-transparent text-muted hover:border-line hover:text-ink"
              }`}
            >
              <Icon size={24} strokeWidth={1.75} aria-hidden="true" />
              {label}
            </button>
          );
        })}
      </div>
      {edges.right && <Arrow side="right" onClick={() => slide(1)} />}
    </div>
  );
}

// 양 끝 화살표. 뒤의 테마가 비치지 않도록 바탕색 그라데이션을 함께 깝니다. 폰에서는 손가락으로 넘기므로 숨깁니다.
function Arrow({ side, onClick }: { side: "left" | "right"; onClick: () => void }) {
  const Icon = side === "left" ? ChevronLeft : ChevronRight;
  return (
    <div
      className={`pointer-events-none absolute inset-y-0 z-10 hidden items-center md:flex ${
        side === "left" ? "left-0 bg-linear-to-r from-sand from-60% pr-8" : "right-0 bg-linear-to-l from-sand from-60% pl-8"
      }`}
    >
      <button
        type="button"
        onClick={onClick}
        aria-label={side === "left" ? "앞 테마 보기" : "다음 테마 보기"}
        className="pointer-events-auto flex h-8 w-8 items-center justify-center rounded-pill border border-line bg-surface shadow-sm transition-shadow hover:shadow-md"
      >
        <Icon size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
