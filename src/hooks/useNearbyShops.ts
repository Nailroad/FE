"use client";

import { useQuery } from "@tanstack/react-query";

import { getEstimateCandidateShops } from "@/apis/estimate";
import type { LatLng } from "@/components/quote/map/KakaoMap";
import { MOCK_QUOTE_CANDIDATES } from "@/mocks/quote";
import type { EstimateRadiusKm } from "@/types/estimate";

import { useAuthSession } from "./useAuthSession";

function distanceKm(a: LatLng, b: LatLng) {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

export function useNearbyShops(center: LatLng, radiusKm: EstimateRadiusKm, enabled = true) {
  const session = useAuthSession();
  const auth = session.data;
  return useQuery({
    queryKey: ["estimate-candidate-shops", auth?.user.userId, center.lat, center.lng, radiusKm],
    enabled: Boolean(auth) && enabled,
    queryFn: async () => {
      const data = await getEstimateCandidateShops(auth!.accessToken, {
        latitude: center.lat,
        longitude: center.lng,
        radiusKm,
      });
      // TODO(mock): 서버에 데이터가 생기면 삭제
      if (process.env.NEXT_PUBLIC_USE_MOCK_FALLBACK === "true" && data.shops.length === 0) {
        return {
          shops: MOCK_QUOTE_CANDIDATES.map((shop) => ({
            ...shop,
            distanceKm: distanceKm(center, { lat: shop.latitude, lng: shop.longitude }),
          })).filter((shop) => shop.distanceKm <= radiusKm),
        };
      }
      return data;
    },
  });
}
