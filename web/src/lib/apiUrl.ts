// 화면이 부를 서버 주소를 고르는 순수 함수입니다.

/** 안드로이드 에뮬레이터 안에서 "내 PC" 를 가리키는 특별한 주소. */
const EMULATOR_HOST = "10.0.2.2";

/**
 * NEXT_PUBLIC_API_URL 값과 지금 화면이 열린 주소(pageHost)로 실제 부를 서버 주소를 고릅니다.
 *
 * - 비어 있으면 http://localhost:8000
 * - 화면이 에뮬레이터의 웹뷰(10.0.2.2)에서 열렸는데 서버가 localhost 로 적혀 있으면 10.0.2.2 로 바꿉니다.
 *   (앱이 3D 지도 화면을 웹뷰로 띄울 때, 에뮬레이터 안의 localhost 는 내 PC 가 아니라 에뮬레이터 자신이기 때문)
 * - 그 밖의 주소(배포 주소 등)는 그대로 씁니다.
 */
export function resolveApiUrl(defined: string | undefined, pageHost: string | null): string {
  const url = (defined || "http://localhost:8000").replace(/\/$/, "");
  if (pageHost === EMULATOR_HOST) return url.replace("//localhost", `//${EMULATOR_HOST}`);
  return url;
}

/** 배포한 웹이 서버를 "자기 주소"로 부를 때 쓰는 길. 예: https://내-웹/api-proxy/spots → 서버의 /spots */
export const API_PROXY_PATH = "/api-proxy";

/**
 * next.config.ts 의 rewrites(전달 규칙)를 만듭니다. target 은 실제 서버 주소(환경변수 API_PROXY_TARGET).
 *
 * 왜 필요한가: 서버는 허용한 화면 주소(ALLOWED_ORIGINS)에서 온 브라우저 요청만 받습니다(CORS).
 * 내가 배포한 웹 주소가 그 목록에 없으면 막히는데, 웹이 자기 주소의 /api-proxy 로 부르고
 * Vercel 이 서버에 대신 전달하면 브라우저 입장에서는 같은 주소라 막히지 않습니다.
 * target 이 비어 있으면(로컬 개발 등) 규칙을 만들지 않습니다.
 */
export function proxyRewrites(target: string | undefined): { source: string; destination: string }[] {
  const base = (target ?? "").trim().replace(/\/$/, "");
  if (!base) return [];
  return [{ source: `${API_PROXY_PATH}/:path*`, destination: `${base}/:path*` }];
}
