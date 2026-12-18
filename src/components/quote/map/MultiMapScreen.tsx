"use client";

import { useRouter } from "next/navigation";
import { useCallback, useRef, useState } from "react";

import Button from "@/components/common/Button";
import CenterPin from "@/components/quote/map/CenterPin";
import { getAddress, getCoordinates } from "@/components/quote/map/getAddress";
import KakaoMap, { type LatLng } from "@/components/quote/map/KakaoMap";
import MapShop from "@/components/quote/map/MapShop";
import MyLocationButton from "@/components/quote/map/MyLocationButton";
import RadiusCircle from "@/components/quote/map/RadiusCircle";
import { useQuote } from "@/components/quote/QuoteProvider";
import SearchField from "@/components/quote/SearchField";
import { useNearbyShops } from "@/hooks/useNearbyShops";
import { MOCK_DEFAULT_CENTER } from "@/mocks/quote";

/**
 * 3A-2. 여러 샵: 전체 지도 (피그마 11 / 13)
 * - 지도 가운데 핀 + 반경 원. 지도를 움직이면 따라옴
 * - 반경 안 샵이 0개면 버튼 비활성 + 안내
 * - TODO: 샵 선택 / 카드는 플로우 확정 후
 */
export default function MultiMapScreen() {
  const router = useRouter();
  const { draft, update } = useQuote();
  const radiusKm = draft.radiusKm ?? 3;

  const [initialCenter] = useState<LatLng>(() =>
    draft.region ? { lat: draft.region.lat, lng: draft.region.lng } : MOCK_DEFAULT_CENTER,
  );
  const [center, setCenter] = useState(initialCenter);
  const [radiusPx, setRadiusPx] = useState(0);
  const [address, setAddress] = useState(draft.region?.address ?? "");
  const [searchQuery, setSearchQuery] = useState<string | null>(null);
  const [searchNotice, setSearchNotice] = useState("");
  const mapRef = useRef<kakao.maps.Map | null>(null);
  const requestId = useRef(0);
  const searchId = useRef(0);

  const shops = useNearbyShops(center, radiusKm);
  const hasShops = shops.length > 0;

  // 처음 한 번: 반경 원이 화면에 다 들어오게 (SDK가 level을 적용한 다음 틱에)
  const handleCreate = useCallback(
    (map: kakao.maps.Map) => {
      if (mapRef.current) return;
      mapRef.current = map;
      const dLat = radiusKm / 111;
      const dLng = radiusKm / (111 * Math.cos((initialCenter.lat * Math.PI) / 180));
      const bounds = new kakao.maps.LatLngBounds(
        new kakao.maps.LatLng(initialCenter.lat - dLat, initialCenter.lng - dLng),
        new kakao.maps.LatLng(initialCenter.lat + dLat, initialCenter.lng + dLng),
      );
      setTimeout(() => map.setBounds(bounds, 80, 16, 120, 16)); // 위 검색창, 아래 버튼 자리
    },
    [initialCenter, radiusKm],
  );

  // 반경(km) → 지금 확대 수준에서 화면 픽셀
  const updateRadiusPx = useCallback(
    (map: kakao.maps.Map) => {
      const c = map.getCenter();
      const dLng = radiusKm / (111 * Math.cos((c.getLat() * Math.PI) / 180));
      const projection = map.getProjection();
      const from = projection.containerPointFromCoords(c);
      const to = projection.containerPointFromCoords(
        new kakao.maps.LatLng(c.getLat(), c.getLng() + dLng),
      );
      setRadiusPx(Math.abs(to.x - from.x));
    },
    [radiusKm],
  );

  const handleCenterChanged = useCallback((map: kakao.maps.Map) => {
    const c = map.getCenter();
    setCenter({ lat: c.getLat(), lng: c.getLng() });
  }, []);

  const handleIdle = useCallback(
    async (map: kakao.maps.Map) => {
      updateRadiusPx(map);
      const c = map.getCenter();
      const id = ++requestId.current;
      const next = await getAddress(c.getLat(), c.getLng());
      if (id === requestId.current && next) setAddress(next);
    },
    [updateRadiusPx],
  );

  const moveToMyLocation = ({ latitude, longitude }: GeolocationCoordinates) => {
    mapRef.current?.panTo(new kakao.maps.LatLng(latitude, longitude));
  };

  async function searchAddress(value: string) {
    const map = mapRef.current;
    const keyword = value.trim();
    if (!map || !keyword) return;

    const id = ++searchId.current;
    const position = await getCoordinates(keyword);
    if (id !== searchId.current) return;

    setSearchNotice(position ? "" : "검색 결과가 없어요. 도로명이나 지번을 확인해 주세요.");
    if (position) {
      map.panTo(position);
      setSearchQuery(null);
    }
  }

  const handleSelect = () => {
    update({ region: { address, ...center } });
    router.push("/quote/schedule");
  };

  return (
    <main className="relative flex h-dvh flex-col overflow-hidden">
      <KakaoMap
        center={initialCenter}
        className="h-full w-full"
        onCreate={handleCreate}
        onIdle={handleIdle}
        onCenterChanged={handleCenterChanged}
        onZoomChanged={updateRadiusPx}
      >
        {shops.map((shop) => (
          <MapShop key={shop.id} position={shop} rating={shop.rating} name={shop.name} />
        ))}
      </KakaoMap>
      <RadiusCircle radiusPx={radiusPx} />
      <CenterPin />

      <div className="px-medium absolute inset-x-0 top-4 z-10">
        <SearchField
          value={searchQuery ?? address}
          onChange={(value) => {
            searchId.current++;
            setSearchQuery(value);
            setSearchNotice("");
          }}
          onBack={() => router.back()}
          onSearch={(value) => void searchAddress(value)}
          placeholder="도로명 또는 지번으로 검색"
        />
        {searchNotice && (
          <p role="status" className="rounded-medium typo-caption1-medium mt-2 bg-white px-3 py-2">
            {searchNotice}
          </p>
        )}
      </div>

      <div className="px-medium gap-medium2 absolute inset-x-0 bottom-[max(34px,env(safe-area-inset-bottom))] z-10 flex flex-col">
        <div className="flex items-end justify-between">
          {/* TODO: 토스트 규격 */}
          {!hasShops ? (
            <p
              role="status"
              className="rounded-medium typo-caption1-medium mx-auto bg-gray-900/90 px-3 py-2 text-white"
            >
              선택 위치에 요청가능한 샵이 없어요
            </p>
          ) : (
            <span />
          )}
          <MyLocationButton onLocate={moveToMyLocation} className="shrink-0" />
        </div>
        <Button disabled={!hasShops || !address} onClick={handleSelect}>
          {hasShops ? `이 지역으로 선택 (${shops.length})` : "이 지역으로 선택"}
        </Button>
      </div>
    </main>
  );
}
