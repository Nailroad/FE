"use client";

import { useRouter } from "next/navigation";
import { useCallback, useRef, useState } from "react";

import defaultPhoto from "@/assets/images/default_photo.png";
import Button from "@/components/common/Button";
import LoadingIndicator from "@/components/common/LoadingIndicator";
import ShopCard from "@/components/common/ShopCard";
import CenterPin from "@/components/quote/map/CenterPin";
import {
  getAddress,
  type LocationResult,
  searchLocations,
} from "@/components/quote/map/getAddress";
import KakaoMap, { type LatLng } from "@/components/quote/map/KakaoMap";
import MapShop from "@/components/quote/map/MapShop";
import MyLocationButton from "@/components/quote/map/MyLocationButton";
import RadiusCircle from "@/components/quote/map/RadiusCircle";
import { useQuote } from "@/components/quote/QuoteProvider";
import SearchField from "@/components/quote/SearchField";
import { useNearbyShops } from "@/hooks/useNearbyShops";

import { DEFAULT_MAP_CENTER } from "./defaultCenter";
import LocationResults from "./LocationResults";

/**
 * 3A-2. 여러 샵: 전체 지도 (피그마 11 / 13)
 * - 지도 가운데 핀 + 반경 원. 지도를 움직이거나 누른 곳으로 이동하면 따라옴
 * - 반경 안 샵이 0개면 버튼 비활성 + 안내
 * - 요청 가능한 샵만 직접 선택
 */
export default function MultiMapScreen() {
  const router = useRouter();
  const { draft, update } = useQuote();
  const radiusKm = draft.radiusKm ?? 1;

  const [initialCenter] = useState<LatLng>(() =>
    draft.region ? { lat: draft.region.lat, lng: draft.region.lng } : DEFAULT_MAP_CENTER,
  );
  const [center, setCenter] = useState(initialCenter);
  const [radiusPx, setRadiusPx] = useState(0);
  const [address, setAddress] = useState(draft.region?.address ?? "");
  const [searchQuery, setSearchQuery] = useState<string | null>(null);
  const [searchNotice, setSearchNotice] = useState("");
  const [results, setResults] = useState<LocationResult[]>([]);
  const [currentLocation, setCurrentLocation] = useState<LatLng>();
  const mapRef = useRef<kakao.maps.Map | null>(null);
  const requestId = useRef(0);
  const searchId = useRef(0);

  const [idleCenter, setIdleCenter] = useState(initialCenter);
  const [selectedIds, setSelectedIds] = useState<number[]>(draft.shopIds ?? []);
  const [focusedId, setFocusedId] = useState<number>();
  const lastCenter = useRef(initialCenter);
  // 샵 말풍선을 누를 때 지도 클릭도 같이 들어오는 경우 무시
  const markerClickedAt = useRef(0);
  const query = useNearbyShops(idleCenter, radiusKm);
  const shops = query.data?.shops ?? [];
  const focused = shops.find((shop) => shop.shopId === focusedId);
  const selected = shops.filter(
    (shop) => shop.requestable === true && shop.shopId > 0 && selectedIds.includes(shop.shopId),
  );
  const isMoving = center.lat !== idleCenter.lat || center.lng !== idleCenter.lng;
  const hasShops = shops.some((shop) => shop.requestable === true && shop.shopId > 0);

  // 처음 한 번: 반경 원이 화면에 다 들어오게 (SDK가 level을 적용한 다음 틱에)
  const handleCreate = useCallback(
    (map: kakao.maps.Map) => {
      mapRef.current = map;
      const dLat = radiusKm / 111;
      const dLng = radiusKm / (111 * Math.cos((initialCenter.lat * Math.PI) / 180));
      const bounds = new kakao.maps.LatLngBounds(
        new kakao.maps.LatLng(initialCenter.lat - dLat, initialCenter.lng - dLng),
        new kakao.maps.LatLng(initialCenter.lat + dLat, initialCenter.lng + dLng),
      );
      setTimeout(() => {
        if (mapRef.current !== map) return;
        map.setBounds(bounds, 80, 16, 120, 16);
        map.setCenter(new kakao.maps.LatLng(initialCenter.lat, initialCenter.lng));
        const projection = map.getProjection();
        const center = map.getCenter();
        const from = projection.containerPointFromCoords(center);
        const to = projection.containerPointFromCoords(
          new kakao.maps.LatLng(center.getLat(), center.getLng() + dLng),
        );
        setRadiusPx(Math.abs(to.x - from.x));
      });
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
    requestId.current++;
    setAddress("");
  }, []);

  const handleIdle = useCallback(
    async (map: kakao.maps.Map) => {
      updateRadiusPx(map);
      const c = map.getCenter();
      const position = { lat: c.getLat(), lng: c.getLng() };
      if (
        Math.abs(position.lat - lastCenter.current.lat) > 0.000001 ||
        Math.abs(position.lng - lastCenter.current.lng) > 0.000001
      ) {
        setSelectedIds([]);
        setFocusedId(undefined);
      }
      lastCenter.current = position;
      setIdleCenter(position);
      setCenter(position);
      const id = ++requestId.current;
      const next = await getAddress(position.lat, position.lng);
      if (id === requestId.current) setAddress(next ?? "");
    },
    [updateRadiusPx],
  );

  // 지도를 누르면 그 위치를 가운데로 (멈추면 주소 · 주변 샵 다시 조회)
  const handleMapClick = useCallback(
    (map: kakao.maps.Map, { latLng }: kakao.maps.event.MouseEvent) => {
      if (Date.now() - markerClickedAt.current < 500) return;
      map.panTo(latLng);
    },
    [],
  );

  const moveToMyLocation = ({ latitude, longitude }: GeolocationCoordinates) => {
    setCurrentLocation({ lat: latitude, lng: longitude });
    mapRef.current?.panTo(new kakao.maps.LatLng(latitude, longitude));
  };

  async function searchAddress(value: string) {
    const map = mapRef.current;
    const keyword = value.trim();
    if (!map || !keyword) return;

    const id = ++searchId.current;
    const matches = await searchLocations(keyword);
    if (id !== searchId.current) return;
    setResults(matches);
    setSearchNotice(matches.length ? "" : "검색 결과가 없어요.");
  }

  const handleSelect = () => {
    update({ region: { address, ...idleCenter }, shopIds: selected.map((shop) => shop.shopId) });
    router.push("/quote/schedule");
  };

  return (
    <main className="relative flex h-[var(--app-height)] flex-col overflow-hidden">
      <KakaoMap
        currentLocation={currentLocation}
        center={initialCenter}
        className="h-full w-full"
        onCreate={handleCreate}
        onIdle={handleIdle}
        onCenterChanged={handleCenterChanged}
        onZoomChanged={updateRadiusPx}
        onClick={handleMapClick}
      >
        {shops.map((shop) => (
          <MapShop
            key={shop.shopId}
            position={{ lat: shop.latitude, lng: shop.longitude }}
            distanceKm={shop.distanceKm}
            name={shop.shopName}
            selected={selectedIds.includes(shop.shopId)}
            onPressStart={() => {
              markerClickedAt.current = Date.now();
            }}
            onClick={() => {
              markerClickedAt.current = Date.now();
              setFocusedId(shop.shopId);
            }}
          />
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
            setResults([]);
            setSearchNotice("");
          }}
          onBack={() => router.back()}
          onSearch={(value) => void searchAddress(value)}
          placeholder="주소 또는 역 이름으로 검색"
        />
        {results.length > 0 && (
          <LocationResults
            results={results}
            onSelect={(result) => {
              setResults([]);
              setSearchQuery(null);
              mapRef.current?.panTo(result.position);
            }}
          />
        )}
        {searchNotice && (
          <p role="status" className="rounded-medium typo-caption1-medium mt-2 bg-white px-3 py-2">
            {searchNotice}
          </p>
        )}
      </div>

      <div className="px-medium gap-medium2 absolute inset-x-0 bottom-[max(34px,env(safe-area-inset-bottom))] z-10 flex flex-col">
        <div className="flex items-end justify-between">
          {query.isPending ? (
            <LoadingIndicator message="샵을 불러오는 중이에요." className="rounded-medium bg-white px-3 py-2! shadow-sm" />
          ) : query.isError ? (
            <button type="button" onClick={() => query.refetch()} className="bg-white px-3 py-2">
              샵 조회 실패 · 다시 시도
            </button>
          ) : !hasShops ? (
            <p
              role="status"
              className="rounded-medium typo-caption1-medium mx-auto bg-gray-900/90 px-3 py-2 text-white"
            >
              {shops.some((shop) => shop.shopId > 0 && shop.requestable === undefined)
                ? "샵의 요청 가능 여부를 확인할 수 없어요."
                : "선택 위치에 요청가능한 샵이 없어요"}
            </p>
          ) : (
            <span />
          )}
          <MyLocationButton onLocate={moveToMyLocation} className="shrink-0" />
        </div>
        {focused && !isMoving && !query.isError && (
          <div className="gap-small rounded-medium flex flex-col bg-white p-2">
            <ShopCard
              imageSrc={focused.imageUrls[0] || defaultPhoto.src}
              imageUnoptimized
              imageAlt={focused.shopName}
              name={focused.shopName}
              address={focused.shopAddress}
              showLike={false}
            />
            <Button
              disabled={
                focused.shopId < 0 ||
                focused.requestable !== true ||
                (selected.length >= 30 && !selectedIds.includes(focused.shopId))
              }
              onClick={() =>
                setSelectedIds((ids) =>
                  ids.includes(focused.shopId)
                    ? ids.filter((id) => id !== focused.shopId)
                    : [...ids, focused.shopId],
                )
              }
            >
              {focused.requestable !== true
                ? "요청 불가"
                : selectedIds.includes(focused.shopId)
                  ? "선택 해제"
                  : "이 샵 선택"}
            </Button>
          </div>
        )}
        <Button
          disabled={!selected.length || !address || isMoving || query.isError || query.isPending}
          onClick={handleSelect}
        >
          {`이 지역으로 선택 (${selected.length})`}
        </Button>
      </div>
    </main>
  );
}
