/*
 * 샵 탭 메인
 * - 지도 + 샵 말풍선, 위에 검색창, 아래 목록 시트
 * - 말풍선을 누르면 시트를 내리고 샵 카드 표시 / 지도 빈 곳을 누르면 다시 시트
 */
"use client";

import { useRouter } from "next/navigation";
import { useCallback, useDeferredValue, useEffect, useRef, useState } from "react";

import defaultPhoto from "@/assets/images/default_photo.png";
import ShopCard from "@/components/common/ShopCard";
import KakaoMap, { type LatLng } from "@/components/quote/map/KakaoMap";
import MapShop from "@/components/quote/map/MapShop";
import MyLocationButton from "@/components/quote/map/MyLocationButton";
import SearchField from "@/components/quote/SearchField";
import { useShopLike } from "@/hooks/useShopLike";
import { MOCK_DEFAULT_CENTER } from "@/mocks/quote";

import ShopFilterBar from "./ShopFilterBar";
import ShopListResults from "./ShopListResults";
import ShopListSheet, { type SheetState } from "./ShopListSheet";
import { type MapBounds, useShopList } from "./useShopList";

export default function ShopMapScreen() {
  const router = useRouter();
  const [bounds, setBounds] = useState<MapBounds>();
  const [sheet, setSheet] = useState<Exclude<SheetState, "hidden">>("expanded");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [keyword, setKeyword] = useState("");
  const [currentLocation, setCurrentLocation] = useState<LatLng>();
  const mapRef = useRef<kakao.maps.Map | null>(null);
  const boundsTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(boundsTimer.current), []);
  // 말풍선을 누를 때 지도 클릭도 같이 들어오는 경우 무시
  const markerClickedAt = useRef(0);

  // 지도가 처음 멈춰서 범위를 알게 된 뒤부터 요청
  const list = useShopList({ bounds, enabled: !!bounds });
  const { shops, sort, setSort, openOnly, setOpenOnly } = list;
  const deferredShops = useDeferredValue(shops);
  const [dragSnapshot, setDragSnapshot] = useState<typeof shops | null>(null);
  const displayedShops = dragSnapshot ?? deferredShops;
  const handleDragStart = useCallback(() => {
    clearTimeout(boundsTimer.current);
    setDragSnapshot(deferredShops);
  }, [deferredShops]);
  const changeLike = useShopLike();
  const selected = shops.find((shop) => shop.shopId === selectedId);

  // 지도에 보이는 범위로 다시 조회
  const updateBounds = useCallback((map: kakao.maps.Map) => {
    setDragSnapshot(null);
    const range = map.getBounds();
    const sw = range.getSouthWest();
    const ne = range.getNorthEast();
    const next = { south: sw.getLat(), north: ne.getLat(), west: sw.getLng(), east: ne.getLng() };
    clearTimeout(boundsTimer.current);
    boundsTimer.current = setTimeout(() => {
      setBounds((previous) =>
        previous &&
        Math.abs(previous.south - next.south) < 0.00001 &&
        Math.abs(previous.north - next.north) < 0.00001 &&
        Math.abs(previous.west - next.west) < 0.00001 &&
        Math.abs(previous.east - next.east) < 0.00001
          ? previous
          : next,
      );
    }, 250);
  }, []);

  // idle은 처음 뜰 때는 안 불려서 만들어질 때도 범위를 읽음
  const handleCreate = useCallback(
    (map: kakao.maps.Map) => {
      mapRef.current = map;
      updateBounds(map);
    },
    [updateBounds],
  );

  const handleMapClick = useCallback(() => {
    if (Date.now() - markerClickedAt.current < 300) return;
    setSelectedId(null);
  }, []);

  const moveToMyLocation = ({ latitude, longitude }: GeolocationCoordinates) => {
    setCurrentLocation({ lat: latitude, lng: longitude });
    mapRef.current?.panTo(new kakao.maps.LatLng(latitude, longitude));
  };

  const myLocationButton = <MyLocationButton onLocate={moveToMyLocation} />;

  return (
    <main className="fixed inset-x-0 top-[env(safe-area-inset-top)] mx-auto h-[var(--app-height)] w-full max-w-[480px] overflow-hidden">
      <KakaoMap
        currentLocation={currentLocation}
        center={MOCK_DEFAULT_CENTER}
        level={5}
        className="size-full"
        onCreate={handleCreate}
        onIdle={updateBounds}
        onDragStart={handleDragStart}
        onClick={handleMapClick}
      >
        {displayedShops.map((shop) => (
          <MapShop
            key={shop.shopId}
            position={{ lat: shop.latitude, lng: shop.longitude }}
            rating={shop.reviewCount > 0 ? shop.averageRating : null}
            name={shop.shopName}
            onClick={() => {
              markerClickedAt.current = Date.now();
              setSelectedId(shop.shopId);
            }}
          />
        ))}
      </KakaoMap>

      <div className="px-medium absolute inset-x-0 top-4 z-30">
        <SearchField
          value={keyword}
          onChange={setKeyword}
          onBack={() => router.back()}
          onSearch={(value) =>
            router.push(
              value.trim()
                ? `/shop/search?keyword=${encodeURIComponent(value.trim())}`
                : "/shop/search",
            )
          }
        />
      </div>

      <ShopListSheet
        state={selected ? "hidden" : sheet}
        onStateChange={setSheet}
        floating={myLocationButton}
        header={
          <ShopFilterBar
            sort={sort}
            onSortChange={setSort}
            openOnly={openOnly}
            onOpenOnlyChange={setOpenOnly}
          />
        }
      >
        <ShopListResults
          shops={displayedShops}
          isPending={list.isPending}
          isError={list.isError}
          hasNextPage={list.hasNextPage}
          isFetchingNextPage={list.isFetchingNextPage}
          fetchNextPage={list.fetchNextPage}
          onLikeChange={changeLike}
          emptyText="이 지역에 샵이 없어요."
        />
      </ShopListSheet>

      {selected && (
        <div className="px-medium gap-medium2 absolute inset-x-0 bottom-[calc(76px+max(34px,env(safe-area-inset-bottom))+12px)] z-20 flex flex-col items-end">
          {myLocationButton}
          <ShopCard
            role="link"
            tabIndex={0}
            onClick={() => router.push(`/shop/${selected.shopId}`)}
            onKeyDown={(e) => e.key === "Enter" && router.push(`/shop/${selected.shopId}`)}
            className="cursor-pointer"
            imageSrc={selected.imageUrls[0] ?? defaultPhoto.src}
            imageAlt={selected.shopName}
            name={selected.shopName}
            address={selected.shopAddress}
            openLabel={selected.status === "OPERATING" ? "영업중" : "휴무중"}
            rating={selected.averageRating}
            reviewCount={selected.reviewCount.toLocaleString()}
            liked={selected.isLiked}
            likeDisabled={selected.shopId < 0}
            onLikeClick={(e) => {
              e.stopPropagation();
              changeLike(selected.shopId, !selected.isLiked);
            }}
          />
        </div>
      )}
    </main>
  );
}
