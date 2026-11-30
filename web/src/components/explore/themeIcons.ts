// 테마 이름 → 아이콘. 탐색 화면 위쪽 테마 줄에서 씁니다.
// 서버(/meta)가 새 테마를 보내도 화면이 깨지지 않도록, 표에 없는 이름은 핀 아이콘으로 그립니다.
import {
  Baby,
  Camera,
  Car,
  Coffee,
  Droplets,
  Landmark,
  MapPin,
  Mountain,
  ScrollText,
  Sparkles,
  Store,
  Trees,
  Waves,
  type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  바다: Waves,
  오름: Mountain,
  숲: Trees,
  폭포: Droplets,
  박물관: Landmark,
  체험: Sparkles,
  카페: Coffee,
  시장: Store,
  역사: ScrollText,
  아이와: Baby,
  사진: Camera,
  드라이브: Car,
};

export function themeIcon(theme: string): LucideIcon {
  return ICONS[theme] ?? MapPin;
}
