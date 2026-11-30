"use client";

// 함께공(외국인) 샘플 — 장소 카드
// 막히는 곳 ① "이름을 못 찾음"을 받은 도구입니다. 외국인은 구글 지도로 여행을 짜는데, 한국 장소는 번역된 이름으로 찾기 어렵습니다.
//   1. 함께공(또는 여행자)이 검색해 장소를 담습니다. 담은 목록과 말은 주소(?ids=&lang=)에 있어서 링크만 보내면 같은 카드가 열립니다.
//   2. 카드마다 우리말 이름을 크게 보여 주고, 좌표로 구글 지도를 열고, "운전기사에게 보여 주기" 화면을 띄웁니다.
//   3. 목록 전체를 KML 파일로 내려받아 구글 마이맵에 한 번에 올립니다 — 여행자가 이미 쓰는 도구에 제주를 얹는 방식.
// 계산(주소 ↔ 목록, KML 만들기, 문구)은 lib/placeCards.ts, 불러오기는 hooks/usePlaceCards.ts 에 있습니다.
import Link from "next/link";
import { Suspense, useCallback, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Check, Download, Link2, Plus } from "lucide-react";
import { DriverView } from "@/components/placeCards/DriverView";
import { PlaceCard } from "@/components/placeCards/PlaceCard";
import { SearchBar } from "@/components/SearchBar";
import { Empty, ErrorBox, Loading } from "@/components/States";
import { LearningNotice } from "@/components/TopicHeader";
import { btnOutline, btnPrimary, card, chip } from "@/components/ui";
import { useAsync } from "@/hooks/useAsync";
import { usePlaceCards } from "@/hooks/usePlaceCards";
import { getSpots } from "@/lib/api";
import { CARD_LANGS, CARD_TEXT, MAX_CARDS, cardsHref, parseIds, parseLang, toKml, type CardLang } from "@/lib/placeCards";
import type { Spot } from "@/lib/types";

// useSearchParams 를 쓰는 화면은 Suspense 로 감싸야 빌드가 통과합니다.
export default function PlaceCardsPage() {
  return (
    <Suspense fallback={<Loading />}>
      <PlaceCards />
    </Suspense>
  );
}

function PlaceCards() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const ids = useMemo(() => parseIds(searchParams.get("ids")), [searchParams]);
  const lang = parseLang(searchParams.get("lang"));
  const text = CARD_TEXT[lang];
  const cards = usePlaceCards(ids);
  const [driverSpot, setDriverSpot] = useState<Spot | null>(null);

  const go = (nextIds: number[], nextLang: CardLang = lang) =>
    router.replace(cardsHref(pathname, nextIds, nextLang), { scroll: false });
  const closeDriver = useCallback(() => setDriverSpot(null), []);

  return (
    <div className="space-y-6">
      <header className="space-y-3">
        <Link href="/topics/global" className="inline-flex items-center gap-1 text-sm font-semibold text-secondary hover:underline">
          <ArrowLeft size={16} aria-hidden="true" />
          Discover Jeju
        </Link>
        <h1 className="text-2xl font-extrabold">장소 카드</h1>
        <p className="text-sm text-muted">
          담은 곳을 외국인의 말로 된 카드로 만들고, 구글 마이맵에 올릴 파일로 내려받습니다. 아래 링크를 보내면 받는 사람도 같은 카드를 봅니다.
        </p>
        <LearningNotice />
      </header>

      <Builder ids={ids} onAdd={(id) => go([...ids, id])} />

      <div className="flex flex-wrap gap-2" role="group" aria-label="Language">
        {CARD_LANGS.map((item) => (
          <button
            key={item.code}
            type="button"
            lang={item.code}
            aria-pressed={lang === item.code}
            onClick={() => go(ids, item.code)}
            className={chip(lang === item.code)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* lang: 여기부터는 고른 말이라고 브라우저에 알려 줍니다(글꼴 · 읽는 소리) */}
      <section lang={lang} className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-xl font-bold">{text.title}</h2>
          <p className="text-sm text-muted">{text.intro}</p>
        </div>

        {ids.length === 0 ? (
          <Empty title="아직 담은 곳이 없어요" hint="위에서 장소를 검색해 담아 보세요." />
        ) : cards.loading ? (
          <Loading />
        ) : cards.error ? (
          <ErrorBox message={cards.error} onRetry={cards.reload} />
        ) : cards.data ? (
          <>
            <Toolbar spots={cards.data.spots} text={text} />
            {cards.data.missing > 0 && (
              <p lang="ko" className="text-sm text-muted">
                {cards.data.missing}곳은 찾지 못해 빼고 보여 드려요(숨겨졌거나 지워진 곳).
              </p>
            )}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {cards.data.spots.map((spot) => (
                <PlaceCard
                  key={spot.id}
                  spot={spot}
                  lang={lang}
                  text={text}
                  onDriver={() => setDriverSpot(spot)}
                  onRemove={() => go(ids.filter((id) => id !== spot.id))}
                />
              ))}
            </div>
            <HowTo text={text} />
          </>
        ) : null}
      </section>

      {driverSpot && <DriverView spot={driverSpot} text={text} lang={lang} onClose={closeDriver} />}
    </div>
  );
}

// 담을 곳 찾기. 목록을 만드는 사람(함께공)이 쓰는 칸이라 우리말로 둡니다.
function Builder({ ids, onAdd }: { ids: number[]; onAdd: (id: number) => void }) {
  const [q, setQ] = useState("");
  const load = useCallback(() => (q ? getSpots({ q, size: 8 }) : Promise.resolve(null)), [q]);
  const found = useAsync(load);
  const full = ids.length >= MAX_CARDS;

  return (
    <section className={`${card} space-y-3 p-4`}>
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="font-bold">장소 담기</h2>
        <span className="text-sm text-muted">
          {ids.length} / {MAX_CARDS}곳
        </span>
      </div>
      <SearchBar onSearch={setQ} label="담을 장소 검색" placeholder="예: 정방폭포, 서귀포, 시장" />
      {q && found.loading && <Loading />}
      {q && found.error && <ErrorBox message={found.error} onRetry={found.reload} />}
      {q && found.data && found.data.items.length === 0 && <Empty title="찾는 곳이 없어요" hint="다른 이름으로 검색해 보세요." />}
      {found.data && found.data.items.length > 0 && (
        <ul className="divide-y divide-line">
          {found.data.items.map((spot) => {
            const added = ids.includes(spot.id);
            return (
              <li key={spot.id} className="flex items-center justify-between gap-3 py-2">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{spot.title}</p>
                  <p className="text-xs text-muted">
                    {spot.category} · {spot.area}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onAdd(spot.id)}
                  disabled={added || full}
                  className={`${added ? btnOutline : btnPrimary} shrink-0 px-4 py-2`}
                >
                  {added ? <Check size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}
                  {added ? "담김" : "담기"}
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {full && <p className="text-sm text-muted">{MAX_CARDS}곳까지 담을 수 있어요. 하나를 빼면 더 담을 수 있어요.</p>}
    </section>
  );
}

// KML 내려받기 · 링크 복사
function Toolbar({ spots, text }: { spots: Spot[]; text: (typeof CARD_TEXT)["en"] }) {
  const [copied, setCopied] = useState(false);

  const download = () => {
    const { kml } = toKml(spots, text.title);
    // 파일을 서버에 두지 않고 브라우저 안에서 바로 만들어 내려받습니다.
    const url = URL.createObjectURL(new Blob([kml], { type: "application/vnd.google-earth.kml+xml" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "jeju-place-cards.kml";
    link.click();
    URL.revokeObjectURL(url);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // 복사를 막은 브라우저면 아무 일도 하지 않습니다(주소창에서 직접 복사할 수 있음).
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={download} disabled={spots.length === 0} className={btnPrimary}>
        <Download size={16} aria-hidden="true" />
        {text.download}
      </button>
      <button type="button" onClick={copy} className={btnOutline}>
        {copied ? <Check size={16} aria-hidden="true" /> : <Link2 size={16} aria-hidden="true" />}
        {copied ? text.copied : text.copyLink}
      </button>
    </div>
  );
}

function HowTo({ text }: { text: (typeof CARD_TEXT)["en"] }) {
  return (
    <section className={`${card} space-y-2 p-4`}>
      <h3 className="font-bold">{text.howTo}</h3>
      <ol className="list-decimal space-y-1 pl-5 text-sm text-muted">
        {text.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
    </section>
  );
}
