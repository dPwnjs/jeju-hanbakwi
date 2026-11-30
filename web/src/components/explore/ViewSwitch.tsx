// 결과를 보는 방식 네 가지(목록 · 지도 · 3D 지도 · 판타지)를 고르는 알약 모양 스위치.
// 폰에서는 칸이 좁아 아이콘만 보이고, 이름은 화면 읽기 프로그램용으로 남겨 둡니다.
import { List, Map as MapIcon, Mountain, Scroll } from "lucide-react";
import type { ExploreView } from "@/lib/exploreFilters";

const OPTIONS: { label: string; value: ExploreView; Icon: typeof List }[] = [
  { label: "목록", value: "", Icon: List },
  { label: "지도", value: "map", Icon: MapIcon },
  { label: "3D 지도", value: "3d", Icon: Mountain },
  { label: "판타지", value: "fantasy", Icon: Scroll },
];

export function ViewSwitch({ value, onChange }: { value: ExploreView; onChange: (view: ExploreView) => void }) {
  return (
    <div className="inline-flex rounded-pill border border-line bg-surface p-1" role="group" aria-label="보는 방식">
      {OPTIONS.map(({ label, value: option, Icon }) => (
        <button
          key={label}
          type="button"
          aria-pressed={value === option}
          aria-label={label}
          onClick={() => onChange(option)}
          className={`inline-flex min-h-9 items-center gap-1.5 rounded-pill px-3 text-sm font-semibold transition-colors ${
            value === option ? "bg-ink text-white" : "text-muted hover:text-ink"
          }`}
        >
          <Icon size={16} aria-hidden="true" />
          <span className="hidden sm:inline">{label}</span>
        </button>
      ))}
    </div>
  );
}
