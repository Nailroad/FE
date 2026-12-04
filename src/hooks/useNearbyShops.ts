import { useMemo } from "react";

import type { LatLng } from "@/components/quote/map/KakaoMap";
import { MOCK_QUOTE_SHOPS } from "@/mocks/quote";

function distanceKm(a: LatLng, b: LatLng) {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/** 반경 안 견적 가능 샵. TODO: 백엔드 API 나오면 useQuery로 교체 */
export function useNearbyShops(center: LatLng, radiusKm: number) {
  return useMemo(
    () => MOCK_QUOTE_SHOPS.filter((shop) => distanceKm(center, shop) <= radiusKm),
    [center, radiusKm],
  );
}
