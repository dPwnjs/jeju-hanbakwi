"use client";

// 탐색 화면의 "필터" 창. 지역 · 실내/실외 · 분류를 한곳에서 고르고, "적용하기"를 눌러야 주소에 반영합니다.
// 고르는 동안에는 창 안에서만 임시로 들고 있습니다. 누를 때마다 주소를 바꾸면 뒤의 목록이 매번 다시 불러와지기 때문입니다.
// 폰에서는 아래에서 올라오는 시트, 넓은 화면에서는 가운데 창으로 보입니다.
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import type { Meta } from "@/lib/types";
import { btnPrimary, chip } from "../ui";

export type DialogFilters = { area: string; category: string; indoor: string };

type Option = { label: string; value: string };

type Props = { meta: Meta; initial: DialogFilters; onApply: (filters: DialogFilters) => void; onClose: () => void };

const EMPTY: DialogFilters = { area: "", category: "", indoor: "" };
const INDOOR: Option[] = [
  { label: "전체", value: "" },
  { label: "실내", value: "true" },
  { label: "실외", value: "false" },
];
const asOptions = (names: string[]): Option[] => names.map((name) => ({ label: name, value: name }));

export function FilterDialog({ meta, initial, onApply, onClose }: Props) {
  const [draft, setDraft] = useState(initial);
  const closeButton = useRef<HTMLButtonElement>(null);

  // 창이 열리면 키보드 초점을 창 안으로 옮기고, Esc 로 닫을 수 있게 합니다.
  useEffect(() => {
    closeButton.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const set = (changes: Partial<DialogFilters>) => setDraft((old) => ({ ...old, ...changes }));

  // 분류는 하나만 고를 수 있습니다. 세 묶음이 같은 값(category)을 나눠 쓰므로, 한 묶음에서 고르면 다른 묶음의 선택은 풀립니다.
  const categoryGroups = [
    { title: "여행지", names: meta.categories },
    { title: "편의 시설", names: meta.place_categories ?? [] },
    { title: "추천 식당", names: meta.food_categories ?? [] },
  ].filter((group) => group.names.length > 0);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center sm:p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="filter-title"
        onClick={(event) => event.stopPropagation()} // 창 안쪽을 눌렀을 때는 닫히지 않게
        className="flex max-h-[90vh] w-full max-w-xl flex-col rounded-t-card bg-surface shadow-xl sm:rounded-card"
      >
        <div className="relative flex items-center justify-center border-b border-line px-6 py-4">
          <button
            ref={closeButton}
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="absolute left-3 flex h-9 w-9 items-center justify-center rounded-pill hover:bg-sand"
          >
            <X size={18} aria-hidden="true" />
          </button>
          <h2 id="filter-title" className="font-bold">
            필터
          </h2>
        </div>

        <div className="flex-1 divide-y divide-line overflow-y-auto px-6">
          <Section title="지역">
            <Choices options={[{ label: "전체", value: "" }, ...asOptions(meta.areas)]} value={draft.area} onChange={(area) => set({ area })} />
          </Section>
          <Section title="실내 · 실외">
            <Choices options={INDOOR} value={draft.indoor} onChange={(indoor) => set({ indoor })} />
          </Section>
          <Section title="분류">
            <div className="space-y-4">
              {categoryGroups.map((group) => (
                <div key={group.title} className="space-y-2">
                  <p className="text-sm text-muted">{group.title}</p>
                  <Choices options={asOptions(group.names)} value={draft.category} onChange={(category) => set({ category })} />
                </div>
              ))}
            </div>
          </Section>
        </div>

        <div className="flex items-center justify-between border-t border-line px-6 py-4">
          <button type="button" onClick={() => setDraft(EMPTY)} className="text-sm font-semibold underline">
            전체 해제
          </button>
          <button type="button" onClick={() => onApply(draft)} className={btnPrimary}>
            적용하기
          </button>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3 py-5">
      <h3 className="text-lg font-bold">{title}</h3>
      {children}
    </section>
  );
}

// 칩 묶음. 고른 칩을 다시 누르면 풀립니다("전체" 칩은 그대로).
function Choices({ options, value, onChange }: { options: Option[]; value: string; onChange: (value: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => (
        <button
          key={option.label}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(value === option.value ? "" : option.value)}
          className={chip(value === option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
