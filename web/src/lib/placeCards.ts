// 장소 카드(함께공 샘플)의 계산을 모은 순수 함수입니다. 화면 없이 테스트합니다.
// - 담은 곳 목록은 주소의 ?ids=1,5,9&lang=zh-TW 로 들고 다닙니다. 링크만 보내면 받는 사람도 같은 카드를 봅니다.
// - 구글 마이맵(My Maps)이 읽는 KML 파일을 만듭니다. 외국인이 이미 쓰는 구글 지도에 제주 목록을 한 번에 올리게 하려고요.
import { buildQuery } from "./format";
import type { Spot } from "./types";

/** 한 목록에 담을 수 있는 최대 개수. (하루 이틀 동선이면 충분하고, 주소 길이도 짧게 둡니다) */
export const MAX_CARDS = 20;

export type CardLang = "en" | "zh-TW" | "zh" | "ja";

export const CARD_LANGS: { code: CardLang; label: string }[] = [
  { code: "en", label: "English" },
  { code: "zh-TW", label: "繁體中文" },
  { code: "zh", label: "简体中文" },
  { code: "ja", label: "日本語" },
];

/** 주소의 lang 값 → 카드 언어. 모르는 값이면 영어. */
export function parseLang(text: string | null): CardLang {
  return CARD_LANGS.some((item) => item.code === text) ? (text as CardLang) : "en";
}

/** "3,1,3,abc,-2" → [3, 1]. 숫자가 아닌 것 · 0 이하 · 겹치는 것은 빼고, 순서는 지키며 MAX_CARDS 개까지. */
export function parseIds(text: string | null): number[] {
  const ids: number[] = [];
  for (const part of (text ?? "").split(",")) {
    const id = Number(part.trim());
    if (Number.isInteger(id) && id > 0 && !ids.includes(id)) ids.push(id);
    if (ids.length === MAX_CARDS) break;
  }
  return ids;
}

/** 목록 · 언어 → 화면 주소. 영어(기본값)는 주소에서 뺍니다. */
export function cardsHref(pathname: string, ids: number[], lang: CardLang): string {
  return `${pathname}${buildQuery({ ids: ids.join(","), lang: lang === "en" ? "" : lang })}`;
}

/** 구글 지도 링크. 좌표가 있으면 좌표로 엽니다(이름 검색은 한국에서 엉뚱한 곳이 나오기 쉬워서). 없으면 우리말 이름 + 주소로 검색. */
export function googleMapsUrl(spot: Pick<Spot, "title" | "address" | "lat" | "lng">): string {
  const query = spot.lat !== null && spot.lng !== null ? `${spot.lat},${spot.lng}` : `${spot.title} ${spot.address}`.trim();
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

/** XML 에서 뜻이 있는 글자(& < > " ')를 바꿔 씁니다. 이름에 & 가 들어가도 파일이 깨지지 않게. */
export function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * 구글 마이맵에 가져오기(Import) 할 수 있는 KML 글을 만듭니다.
 * 좌표가 없는 곳은 지도에 찍을 수 없으니 빼고, 뺀 개수를 함께 돌려줍니다(화면에서 알려 주려고).
 * KML 좌표는 "경도,위도" 순서입니다(위도,경도가 아님).
 */
export function toKml(spots: Spot[], title: string): { kml: string; skipped: number } {
  const located = spots.filter((spot) => spot.lat !== null && spot.lng !== null);
  const placemarks = located
    .map((spot) =>
      [
        "    <Placemark>",
        `      <name>${escapeXml(spot.title)}</name>`,
        `      <description>${escapeXml([spot.one_liner, spot.address].filter(Boolean).join("\n"))}</description>`,
        `      <Point><coordinates>${spot.lng},${spot.lat},0</coordinates></Point>`,
        "    </Placemark>",
      ].join("\n"),
    )
    .join("\n");
  const kml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<kml xmlns="http://www.opengis.net/kml/2.2">',
    "  <Document>",
    `    <name>${escapeXml(title)}</name>`,
    placemarks,
    "  </Document>",
    "</kml>",
    "",
  ]
    .filter((line) => line !== "")
    .join("\n");
  return { kml: `${kml}\n`, skipped: spots.length - located.length };
}

/** 지역 이름(우리 DB 기준 네 가지)을 고른 말로. 표에 없으면 우리말 그대로. */
const AREA_NAMES: Record<string, Record<CardLang, string>> = {
  제주시: { en: "Jeju City", "zh-TW": "濟州市", zh: "济州市", ja: "済州市" },
  서귀포시: { en: "Seogwipo City", "zh-TW": "西歸浦市", zh: "西归浦市", ja: "西帰浦市" },
  동부: { en: "East Jeju", "zh-TW": "濟州東部", zh: "济州东部", ja: "済州東部" },
  서부: { en: "West Jeju", "zh-TW": "濟州西部", zh: "济州西部", ja: "済州西部" },
};

export function areaName(area: string, lang: CardLang): string {
  return AREA_NAMES[area]?.[lang] ?? area;
}

/** 서귀포에 있는 곳인지(함께공이 짚은 지역이라 카드에 표시합니다). 주소나 지역 이름으로 봅니다. */
export function isSeogwipo(spot: Pick<Spot, "area" | "address">): boolean {
  return spot.area === "서귀포시" || spot.address.includes("서귀포");
}

/** 카드 화면에서 외국인이 읽는 글. 우리말 이름 · 주소는 번역하지 않고 그대로 크게 보여 줍니다(보여 주고 찾게 하려고). */
export type CardText = {
  title: string;
  intro: string;
  showName: string;
  openMap: string;
  showDriver: string;
  driverLine: string;
  close: string;
  download: string;
  copyLink: string;
  copied: string;
  seogwipo: string;
  noLocation: string;
  howTo: string;
  steps: string[];
};

export const CARD_TEXT: Record<CardLang, CardText> = {
  en: {
    title: "My Jeju place cards",
    intro: "Show the Korean name to a driver or a local, open it in Google Maps, or put the whole list on your own Google map.",
    showName: "Show this name",
    openMap: "Open in Google Maps",
    showDriver: "Show to driver",
    driverLine: "Please take me here.",
    close: "Close",
    download: "Download for Google My Maps (KML)",
    copyLink: "Copy link to this list",
    copied: "Copied!",
    seogwipo: "Seogwipo",
    noLocation: "No map pin — search by the Korean name.",
    howTo: "Put this list on your Google map",
    steps: [
      "Download the KML file.",
      "Open google.com/mymaps and choose Create a new map.",
      "Click Import and choose the file.",
      "Open the map in the Google Maps app: Saved → Maps.",
    ],
  },
  "zh-TW": {
    title: "我的濟州地點卡",
    intro: "把韓文名稱給司機或當地人看、用 Google 地圖開啟，或把整份清單放進你自己的 Google 地圖。",
    showName: "出示這個名稱",
    openMap: "用 Google 地圖開啟",
    showDriver: "給司機看",
    driverLine: "請帶我到這裡。",
    close: "關閉",
    download: "下載 Google 我的地圖檔（KML）",
    copyLink: "複製這份清單的連結",
    copied: "已複製！",
    seogwipo: "西歸浦",
    noLocation: "沒有地圖座標，請用韓文名稱搜尋。",
    howTo: "把清單放進 Google 地圖",
    steps: [
      "下載 KML 檔案。",
      "開啟 google.com/mymaps，選擇「建立新地圖」。",
      "按「匯入」並選擇檔案。",
      "在 Google 地圖 App 的「已儲存」→「地圖」中開啟。",
    ],
  },
  zh: {
    title: "我的济州地点卡",
    intro: "把韩文名称给司机或当地人看、用谷歌地图打开，或把整份清单放进你自己的谷歌地图。",
    showName: "出示这个名称",
    openMap: "用谷歌地图打开",
    showDriver: "给司机看",
    driverLine: "请带我到这里。",
    close: "关闭",
    download: "下载谷歌我的地图文件（KML）",
    copyLink: "复制这份清单的链接",
    copied: "已复制！",
    seogwipo: "西归浦",
    noLocation: "没有地图坐标，请用韩文名称搜索。",
    howTo: "把清单放进谷歌地图",
    steps: [
      "下载 KML 文件。",
      "打开 google.com/mymaps，选择“创建新地图”。",
      "点击“导入”并选择文件。",
      "在谷歌地图 App 的“已保存”→“地图”中打开。",
    ],
  },
  ja: {
    title: "わたしの済州プレイスカード",
    intro: "韓国語の名前を運転手や地元の人に見せたり、Google マップで開いたり、リストごと自分の Google マップに入れたりできます。",
    showName: "この名前を見せる",
    openMap: "Google マップで開く",
    showDriver: "運転手に見せる",
    driverLine: "ここまでお願いします。",
    close: "閉じる",
    download: "Google マイマップ用にダウンロード（KML）",
    copyLink: "このリストのリンクをコピー",
    copied: "コピーしました",
    seogwipo: "西帰浦",
    noLocation: "地図の位置がありません。韓国語の名前で検索してください。",
    howTo: "リストを Google マップに入れる",
    steps: [
      "KML ファイルをダウンロードします。",
      "google.com/mymaps を開き「新しい地図を作成」を選びます。",
      "「インポート」を押してファイルを選びます。",
      "Google マップ アプリの「保存済み」→「マップ」で開きます。",
    ],
  },
};

/** 운전기사에게 보여 줄 우리말 문장. 고른 말과 상관없이 늘 우리말입니다. */
export const DRIVER_LINE_KO = "여기로 가 주세요.";
