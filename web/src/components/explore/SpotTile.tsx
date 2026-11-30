// 탐색 화면 전용 카드. 숙소 예약 앱처럼 테두리 없이 큰 사진과 짧은 글 세 줄만 둡니다.
// (홈 · 내 여행은 테두리 있는 SpotCard 를 그대로 씁니다)
// 마우스를 올리거나 키보드 초점이 오면 onHover 로 알려, 옆 지도에서 이 곳의 핀을 강조합니다.
import Link from "next/link";
import type { Spot } from "@/lib/types";
import { SpotImage } from "../SpotImage";

type Props = { spot: Spot; onHover?: (id: number | null) => void };

export function SpotTile({ spot, onHover }: Props) {
  return (
    <article onMouseEnter={() => onHover?.(spot.id)} onMouseLeave={() => onHover?.(null)}>
      <Link
        href={`/spots/${spot.id}`}
        onFocus={() => onHover?.(spot.id)}
        onBlur={() => onHover?.(null)}
        className="group block space-y-2.5"
      >
        <div className="relative overflow-hidden rounded-card">
          <SpotImage
            imageUrl={spot.image_url}
            title={spot.title}
            tags={spot.theme_tags}
            className="aspect-square w-full transition-transform duration-300 group-hover:scale-105"
          />
          <span className="absolute left-3 top-3 rounded-pill bg-surface/95 px-2.5 py-1 text-xs font-semibold text-ink shadow-sm">
            {spot.indoor ? "실내" : "실외"}
          </span>
        </div>
        <div className="space-y-0.5">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="truncate font-semibold">{spot.title}</h3>
            <span className="shrink-0 text-sm text-muted">{spot.area}</span>
          </div>
          <p className="text-sm text-muted">{spot.category}</p>
          <p className="line-clamp-1 text-sm text-muted">{spot.one_liner}</p>
        </div>
      </Link>
    </article>
  );
}
