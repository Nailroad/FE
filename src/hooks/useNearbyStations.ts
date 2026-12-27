"use client";

import { useQuery } from "@tanstack/react-query";
import { useKakaoLoader } from "react-kakao-maps-sdk";

import { searchNearbyStations } from "@/apis/kakaoPlaces";
import { getCoordinates } from "@/components/quote/map/getAddress";
import type { LatLng } from "@/components/quote/map/KakaoMap";

type ShopLocation = {
  address: string;
  geocodeAddress?: string;
  lat: number | null;
  lng: number | null;
};

function validCenter(lat: number | null, lng: number | null): LatLng | undefined {
  if (
    lat === null ||
    lng === null ||
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    Math.abs(lat) > 90 ||
    Math.abs(lng) > 180 ||
    (lat === 0 && lng === 0)
  )
    return undefined;
  return { lat, lng };
}

export function useNearbyStations(location: ShopLocation) {
  const [loading, loaderError] = useKakaoLoader({
    appkey: process.env.NEXT_PUBLIC_KAKAO_MAP_KEY ?? "",
    libraries: ["clusterer", "services"],
  });
  const registeredCenter = validCenter(location.lat, location.lng);
  const address = location.geocodeAddress?.trim() || location.address?.trim() || "";
  const sdkReady =
    !loading && !loaderError && typeof kakao !== "undefined" && Boolean(kakao.maps?.services);
  const sdkFailed = !loading && !sdkReady;

  // 백엔드에서 좌표가 제공되면 주소를 다시 검색하지 않음
  const coordinates = useQuery({
    queryKey: ["kakao-shop-coordinates", address],
    enabled: sdkReady && !registeredCenter && Boolean(address),
    queryFn: async () => {
      const result = await getCoordinates(address);
      const center = result && validCenter(result.getLat(), result.getLng());
      if (!center) throw new Error("샵 주소의 위치를 찾을 수 없어요.");
      return center;
    },
    staleTime: 5 * 60_000,
    retry: false,
    refetchOnWindowFocus: false,
  });
  const center = registeredCenter ?? coordinates.data;
  const query = useQuery({
    queryKey: ["nearby-stations", center?.lat, center?.lng],
    enabled: sdkReady && Boolean(center),
    queryFn: () => searchNearbyStations(center!),
    staleTime: 5 * 60_000,
    retry: false,
    refetchOnWindowFocus: false,
  });

  const resolvingLocation =
    !registeredCenter && Boolean(address) && !sdkFailed && coordinates.isPending;
  const isLoading =
    !sdkFailed &&
    Boolean(registeredCenter || address) &&
    (loading || resolvingLocation || (Boolean(center) && query.isPending));
  const error = sdkFailed
    ? "지하철역 정보를 불러오지 못했어요."
    : !registeredCenter && coordinates.isError
      ? coordinates.error.message
      : query.isError
        ? query.error.message
        : undefined;

  return {
    center,
    stations: query.data ?? [],
    isLoading,
    resolvingLocation,
    error,
    retry: sdkFailed
      ? undefined
      : () => {
          if (!registeredCenter && coordinates.isError) void coordinates.refetch();
          else if (center) void query.refetch();
        },
  };
}
