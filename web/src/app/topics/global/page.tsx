"use client";

// 함께공(외국인) 샘플 — Discover Jeju
// 한국 여행을 준비하는 외국인에게 그 사람의 말로 제주와 서귀포를 소개하고, 세 가지 질문으로 취향에 맞는 곳을 골라 줍니다.
// 기업이 짚은 "막히는 곳" 세 군데를 하나씩 받았습니다: 이름을 못 찾음 → 우리말 이름 + 구글 지도 링크,
// 차 없이 못 감 → 지도 앱 · 버스 안내와 공식 링크, 메뉴를 못 읽음 → 메뉴 카드(몸국은 Body Soup 이 아닙니다).
// 이 화면의 글자는 서버가 고른 말(lang)로 보내 준 것을 그대로 씁니다. 화면에 우리말을 직접 적지 않습니다.
import Link from "next/link";
import { useCallback, useState } from "react";
import { ExternalLink, MapPin } from "lucide-react";
import { SpotImage } from "@/components/SpotImage";
import { ErrorBox, Loading } from "@/components/States";
import { LearningNotice, TopicHeader } from "@/components/TopicHeader";
import { btnOutline, card, chip } from "@/components/ui";
import { getGlobalGuide } from "@/lib/api";
import { buildQuery } from "@/lib/format";
import { cardsHref, parseLang } from "@/lib/placeCards";
import { quizResult } from "@/lib/topics";
import type { GlobalGuide, GuidePick, MenuCard } from "@/lib/types";
import { useAsync } from "@/hooks/useAsync";
import { useTopic } from "@/hooks/useTopic";

const FALLBACK = {
  company: "함께공",
  field: "외국인",
  question: "해외에 사는, 한국 여행을 준비하는 외국인이 제주도를 · 서귀포를 더 쉽게 알게 하려면?",
};
// 서버에 묻기 전에도 단추를 그릴 수 있게 둔 목록. 서버가 준 langs 가 오면 그것을 씁니다.
const LANGS = [
  { code: "en", label: "English" },
  { code: "zh-TW", label: "繁體中文" },
  { code: "zh", label: "简体中文" },
  { code: "ja", label: "日本語" },
];

export default function GlobalPage() {
  const topic = useTopic("global");
  const [lang, setLang] = useState("en");
  const load = useCallback(() => getGlobalGuide(lang), [lang]);
  const guide = useAsync(load);

  return (
    <div className="space-y-6">
      <TopicHeader topic={topic ?? FALLBACK} title={topic?.title ?? "Discover Jeju"} />
      <div className="flex flex-wrap gap-2" role="group" aria-label="Language">
        {(guide.data?.langs ?? LANGS).map((item) => (
          <button
            key={item.code}
            type="button"
            lang={item.code}
            aria-pressed={lang === item.code}
            onClick={() => setLang(item.code)}
            className={chip(lang === item.code)}
          >
            {item.label}
          </button>
        ))}
      </div>
      {/* 막히는 곳 ① "이름을 못 찾음"을 받은 도구. 지금 고른 말을 그대로 넘깁니다. */}
      <Link
        href={cardsHref("/topics/global/cards", [], parseLang(lang))}
        className={`${card} flex items-center justify-between gap-3 p-4 hover:border-secondary`}
      >
        <span className="space-y-0.5">
          <span className="block font-bold">장소 카드 만들기 · Place cards</span>
          <span className="block text-sm text-muted">우리말 이름 카드 · 구글 지도 열기 · 구글 마이맵(KML) 내려받기</span>
        </span>
        <MapPin size={20} aria-hidden="true" className="shrink-0 text-secondary" />
      </Link>
      {guide.loading && <Loading text="Loading..." />}
      {guide.error && <ErrorBox message={guide.error} onRetry={guide.reload} />}
      {/* key: 말을 바꾸면 퀴즈에서 고른 답도 처음으로 돌립니다 */}
      {guide.data && <Guide key={guide.data.lang} guide={guide.data} />}
    </div>
  );
}

function Guide({ guide }: { guide: GlobalGuide }) {
  const { labels } = guide;
  return (
    // lang: 브라우저와 화면 읽기 프로그램에게 "여기부터는 이 말"이라고 알려 줍니다(글꼴 · 읽는 소리가 달라집니다)
    <div lang={guide.lang} className="space-y-8">
      <section className="space-y-3 rounded-card bg-secondary p-6 text-white md:p-10">
        <h2 className="text-2xl font-extrabold md:text-4xl">{guide.hero.title}</h2>
        <p className="max-w-2xl text-white/90">{guide.hero.body}</p>
      </section>
      {/* 읽는 사람의 말로 된 학습용 표시. 머리의 우리말 표시는 외국인이 읽지 못합니다. */}
      <LearningNotice text={labels.learning} />

      <section className="space-y-3">
        <h2 className="text-lg font-bold">{labels.why}</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {guide.reasons.map((reason) => (
            <li key={reason.title} className={`${card} space-y-1 p-4`}>
              <h3 className="font-bold">{reason.title}</h3>
              <p className="text-sm text-muted">{reason.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <Quiz guide={guide} />

      <section className="space-y-3">
        <h2 className="text-lg font-bold">{labels.picks}</h2>
        <PickGrid picks={guide.picks} labels={labels} />
        <p className="text-xs text-muted">{labels.korean_note}</p>
      </section>

      <Menu cards={guide.menu} labels={labels} />

      <section className="space-y-3">
        <h2 className="text-lg font-bold">{labels.tips}</h2>
        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {guide.tips.map((tip) => (
            <div key={tip.title} className={`${card} space-y-1 p-4`}>
              <dt className="font-bold">{tip.title}</dt>
              <dd className="text-sm text-muted">{tip.body}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">{labels.links}</h2>
        <ul className="space-y-1.5 text-sm">
          {guide.links.map((link) => (
            <li key={link.url}>
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-secondary hover:underline"
              >
                {link.label}
                <ExternalLink size={14} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

// 메뉴 카드: 번역 앱이 소리만 옮기거나 틀리게 옮기는 제주 음식을, 무엇인지 알 수 있게 풀어 줍니다.
// 우리말 이름을 가장 크게 둡니다 — 식당에서 이 화면을 그대로 보여 주고 주문할 수 있게.
function Menu({ cards, labels }: { cards: MenuCard[]; labels: Record<string, string> }) {
  return (
    <section className="space-y-3">
      <div className="space-y-1">
        <h2 className="text-lg font-bold">{labels.menu}</h2>
        <p className="text-sm text-muted">{labels.menu_hint}</p>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((item) => (
          <li key={item.korean} className={`${card} space-y-1.5 p-4`}>
            <p lang="ko" className="text-2xl font-extrabold">
              {item.korean}
            </p>
            <p className="text-xs text-muted">{item.roman}</p>
            {item.wrong && (
              <p className="text-xs text-muted">
                {labels.wrong}: <s>{item.wrong}</s>
              </p>
            )}
            <h3 className="font-bold text-primary">{item.name}</h3>
            <p className="text-sm text-muted">{item.what}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

// 질문마다 하나씩 고르면, 가장 많이 고른 테마와 그 테마의 곳을 보여 줍니다.
function Quiz({ guide }: { guide: GlobalGuide }) {
  const { labels, quiz } = guide;
  const [answers, setAnswers] = useState<(string | undefined)[]>([]);
  const done = quiz.every((_, i) => answers[i]);
  const theme = done ? quizResult(answers) : null;

  const choose = (questionIndex: number, value: string) =>
    setAnswers((old) => {
      const next = [...old];
      next[questionIndex] = value;
      return next;
    });

  return (
    <section className="space-y-4 rounded-card bg-primary/10 p-5">
      <div className="space-y-1">
        <h2 className="text-lg font-bold">{labels.quiz}</h2>
        <p className="text-sm text-muted">{labels.quiz_hint}</p>
      </div>
      {quiz.map((question, i) => (
        <fieldset key={question.id} className="space-y-2">
          <legend className="font-semibold">
            {i + 1}. {question.text}
          </legend>
          <div className="flex flex-wrap gap-2">
            {question.options.map((option) => (
              <button
                key={option.label}
                type="button"
                aria-pressed={answers[i] === option.theme}
                onClick={() => choose(i, option.theme)}
                className={chip(answers[i] === option.theme)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </fieldset>
      ))}
      {theme && (
        <div role="status" className="space-y-3 rounded-card bg-surface p-4">
          <p className="text-sm text-muted">{labels.result}</p>
          <p className="text-2xl font-extrabold text-primary">{guide.themes[theme] ?? theme}</p>
          <PickGrid picks={guide.picks.filter((pick) => pick.theme === theme)} labels={labels} />
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => setAnswers([])} className={btnOutline}>
              {labels.retry}
            </button>
            <Link href={`/explore${buildQuery({ theme })}`} className="text-sm font-semibold text-secondary hover:underline">
              {labels.more}
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}

function PickGrid({ picks, labels }: { picks: GuidePick[]; labels: Record<string, string> }) {
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
      {picks.map((pick) => (
        <li key={pick.name} className="overflow-hidden rounded-card border border-line bg-surface">
          <SpotImage
            imageUrl={pick.spot?.image_url ?? null}
            title={pick.name}
            tags={pick.spot?.theme_tags ?? [pick.theme]}
            className="aspect-4/3 w-full"
          />
          <div className="space-y-1.5 p-3">
            {pick.seogwipo && (
              <p className="inline-block rounded-pill bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
                {labels.seogwipo}
              </p>
            )}
            <h3 className="text-sm font-bold">{pick.name}</h3>
            <p className="text-xs text-muted">{pick.blurb}</p>
            {/* 우리말 이름: 외국인은 이 이름으로 검색하지 못하지만, 택시 기사 · 가게 주인에게 보여 줄 수는 있습니다 */}
            <p className="text-xs text-muted">
              {labels.korean}:{" "}
              <span lang="ko" className="font-semibold text-ink">
                {pick.korean}
              </span>
            </p>
            <div className="flex flex-wrap gap-x-3 gap-y-1">
              {/* 위치를 모르는 곳은 열 지도가 없으니 링크를 그리지 않습니다 */}
              {pick.maps_url && (
                <a
                  href={pick.maps_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-secondary hover:underline"
                >
                  <MapPin size={12} aria-hidden="true" />
                  {labels.map}
                </a>
              )}
              {/* DB 에서 짝을 찾지 못한 곳은 갈 상세 화면이 없으니 링크를 그리지 않습니다 */}
              {pick.spot && (
                <Link href={`/spots/${pick.spot.id}`} className="text-xs font-semibold text-secondary hover:underline">
                  {labels.detail}
                </Link>
              )}
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
