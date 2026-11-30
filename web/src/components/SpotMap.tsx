"use client";

// 지도(Leaflet + OpenStreetMap). 브라우저에서만 동작하므로 SpotMapView 를 통해 불러옵니다.
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import Link from "next/link";
import { useEffect, useMemo } from "react";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import { withLocation, type MapSpot, type MaybeLocated } from "@/lib/mapSpots";

// Leaflet 기본 핀 이미지는 번들러에서 경로가 깨지기 쉬워서, CSS 로 직접 그린 핀(divIcon)을 씁니다.
const pin = L.divIcon({
  className: "", // Leaflet 기본 클래스(흰 네모)를 없앱니다
  html: '<div class="jeju-pin" style="width:26px;height:26px"></div>',
  iconSize: [26, 26],
  iconAnchor: [13, 26], // 핀 끝이 좌표를 가리키도록
  popupAnchor: [0, -26],
});

// 탐색 화면에서 마우스를 올린 카드의 핀. 더 크고 진한 색으로 다른 핀 위에 올라옵니다.
const activePin = L.divIcon({
  className: "",
  html: '<div class="jeju-pin jeju-pin-active" style="width:34px;height:34px"></div>',
  iconSize: [34, 34],
  iconAnchor: [17, 34],
  popupAnchor: [0, -34],
});

// 핀이 여러 개면 전부 보이도록 지도 범위를 맞춥니다.
function FitBounds({ spots }: { spots: MapSpot[] }) {
  const map = useMap();
  useEffect(() => {
    if (spots.length > 1) {
      map.fitBounds(
        spots.map((s) => [s.lat, s.lng] as [number, number]),
        { padding: [30, 30], maxZoom: 13 },
      );
    }
  }, [map, spots]);
  return null;
}

type Props = {
  spots: MaybeLocated[];
  className?: string;
  /** false 면 핀의 말풍선에 "자세히" 링크를 넣지 않습니다(양조장처럼 상세 화면이 없는 곳). */
  detailLinks?: boolean;
  /** 강조할 핀의 관광지 번호(탐색 화면에서 마우스를 올린 카드). 없으면 모두 같은 핀입니다. */
  activeId?: number | null;
};

export default function SpotMap({ spots: all, className = "", detailLinks = true, activeId = null }: Props) {
  // 위치가 없는 곳은 지도에 그릴 수 없으니 뺍니다(Leaflet 은 null 좌표에서 오류를 냅니다).
  const spots = useMemo(() => withLocation(all), [all]);
  const first = spots[0];
  const center: [number, number] = first ? [first.lat, first.lng] : [33.38, 126.55]; // 제주도 가운데
  const zoom = spots.length === 1 ? 14 : 9;

  return (
    <MapContainer center={center} zoom={zoom} scrollWheelZoom={false} className={`z-0 ${className}`}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <FitBounds spots={spots} />
      {spots.map((spot) => (
        <Marker
          key={spot.id}
          position={[spot.lat, spot.lng]}
          icon={spot.id === activeId ? activePin : pin}
          zIndexOffset={spot.id === activeId ? 1000 : 0}
          title={spot.title}
        >
          <Popup>
            <strong>{spot.title}</strong>
            {detailLinks && (
              <>
                <br />
                <Link href={`/spots/${spot.id}`} className="text-secondary underline">
                  자세히
                </Link>
              </>
            )}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
