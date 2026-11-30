import type { Metadata } from "next";

// 화면 파일(page.tsx)이 "use client" 라서, 제목·설명은 이 layout 에서 지정합니다.
export const metadata: Metadata = {
  title: "장소 카드",
  description: "제주 장소를 외국인의 말로 된 카드로 만들고, 구글 마이맵에 올릴 파일로 내려받습니다.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
