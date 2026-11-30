// 장소 카드 한 장. 우리말 이름을 가장 크게 둡니다 — 운전기사 · 직원에게 화면을 그대로 보여 주고, 지도 앱에 그대로 쳐 넣을 수 있게.
// 이름과 주소는 번역하지 않습니다(번역된 이름으로는 한국 지도에서 찾지 못하는 것이 바로 막히는 곳이라서).
import { Car, ExternalLink, MapPinOff, X } from "lucide-react";
import { SpotImage } from "@/components/SpotImage";
import { card } from "@/components/ui";
import { areaName, googleMapsUrl, isSeogwipo, type CardLang, type CardText } from "@/lib/placeCards";
import type { Spot } from "@/lib/types";

type Props = {
  spot: Spot;
  lang: CardLang;
  text: CardText;
  onDriver: () => void;
  onRemove: () => void;
};

export function PlaceCard({ spot, lang, text, onDriver, onRemove }: Props) {
  const located = spot.lat !== null && spot.lng !== null;
  return (
    <article className={`${card} flex flex-col overflow-hidden`}>
      <div className="flex gap-3 p-4">
        <SpotImage imageUrl={spot.image_url} title={spot.title} tags={spot.theme_tags} className="h-20 w-20 shrink-0 rounded-xl" />
        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-xs text-muted">{text.showName}</p>
          <p lang="ko" className="text-2xl font-extrabold leading-tight break-keep">
            {spot.title}
          </p>
          <p lang="ko" className="text-xs text-muted">
            {spot.address}
          </p>
          <div className="flex flex-wrap gap-1.5 pt-1">
            <span className="rounded-pill bg-sand px-2 py-0.5 text-xs font-semibold ring-1 ring-line">{areaName(spot.area, lang)}</span>
            {/* 지역이 이미 "서귀포시"면 겹치므로, 동부 · 서부로 묶였지만 주소가 서귀포인 곳에만 붙입니다(예: 성산 · 중문 쪽) */}
            {isSeogwipo(spot) && spot.area !== "서귀포시" && (
              <span className="rounded-pill bg-teal-50 px-2 py-0.5 text-xs font-semibold text-secondary">{text.seogwipo}</span>
            )}
          </div>
        </div>
        {/* 빼기: 목록을 만드는 사람(함께공)이 쓰는 단추라 이름은 우리말로 둡니다 */}
        <button
          type="button"
          onClick={onRemove}
          aria-label={`${spot.title} 빼기`}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-pill text-muted hover:bg-sand hover:text-ink"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>
      {!located && (
        <p className="flex items-center gap-1.5 px-4 pb-3 text-xs text-muted">
          <MapPinOff size={14} aria-hidden="true" />
          {text.noLocation}
        </p>
      )}
      <div className="mt-auto grid grid-cols-2 border-t border-line text-sm font-semibold">
        <a
          href={googleMapsUrl(spot)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-11 items-center justify-center gap-1.5 px-2 text-center text-secondary hover:bg-sand"
        >
          {text.openMap}
          <ExternalLink size={14} aria-hidden="true" />
        </a>
        <button
          type="button"
          onClick={onDriver}
          className="flex min-h-11 items-center justify-center gap-1.5 border-l border-line px-2 hover:bg-sand"
        >
          <Car size={16} aria-hidden="true" />
          {text.showDriver}
        </button>
      </div>
    </article>
  );
}
