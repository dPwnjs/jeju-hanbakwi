"use client";

// "운전기사에게 보여 주기" 화면. 휴대폰을 그대로 돌려 보여 주는 용도라, 우리말을 화면 가득 크고 진하게 씁니다.
// 여행자가 읽을 수 있게 고른 말로 된 같은 뜻의 문장과 닫기 단추만 작게 둡니다. Esc 로도 닫힙니다.
import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { DRIVER_LINE_KO, type CardText } from "@/lib/placeCards";
import type { Spot } from "@/lib/types";

export function DriverView({ spot, text, lang, onClose }: { spot: Spot; text: CardText; lang: string; onClose: () => void }) {
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeButton.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={text.showDriver}
      className="fixed inset-0 z-50 flex flex-col bg-ink p-6 text-white"
    >
      <div className="flex justify-end">
        <button
          ref={closeButton}
          type="button"
          onClick={onClose}
          lang={lang}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-pill bg-white/10 px-4 text-sm font-semibold hover:bg-white/20"
        >
          <X size={18} aria-hidden="true" />
          {text.close}
        </button>
      </div>
      <div lang="ko" className="flex flex-1 flex-col justify-center gap-6 text-center">
        <p className="text-2xl font-bold text-white/80 md:text-3xl">{DRIVER_LINE_KO}</p>
        <p className="text-5xl font-extrabold leading-tight break-keep md:text-7xl">{spot.title}</p>
        <p className="text-lg text-white/80 md:text-2xl">{spot.address}</p>
      </div>
      <p lang={lang} className="text-center text-sm text-white/60">
        {text.driverLine}
      </p>
    </div>
  );
}
