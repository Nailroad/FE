/*
 * 샵 탭 메인
 * - 지도 + 샵 말풍선, 위에 검색창, 아래 목록 시트
 * - 말풍선을 누르면 시트를 내리고 샵 카드 표시 / 지도 빈 곳을 누르면 다시 시트
 * - 카드가 없을 때 지도를 누르면 그 위치에 핀 + 지도 이동 (이동한 범위로 샵 다시 조회)
 * - 검색(엔터): 지역 · 역이 있으면 검색창 아래에 띄움(누르면 핀 + 이동), 없으면 바로 샵 검색 화면
 * - 목록 시트를 끝까지 올리면 샵 검색 화면 모양(뒤로가기 + 검색창)으로 바뀜, 목록은 보던 지역 그대로
 */
"use client";

import { useRouter } from "next/navigation";
import { useCallback, useDeferredValue, useEffect, useRef, useState } from "react";

import defaultPhoto from "@/assets/images/default_photo.png";
import ShopCard from "@/components/common/ShopCard";
import type { LocationResult } from "@/components/quote/map/getAddress";
import KakaoMap, { type LatLng } from "@/components/quote/map/KakaoMap";
import LocationPin from "@/components/quote/map/LocationPin";
import MapShop from "@/components/quote/map/MapShop";
import MyLocationButton from "@/components/quote/map/MyLocationButton";
import SearchField from "@/components/quote/SearchField";
import { useShopLike } from "@/hooks/useShopLike";
import { MOCK_DEFAULT_CENTER } from "@/mocks/quote";

import MapLocationResults, { searchAreas } from "./MapLocationResults";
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
  const [pinned, setPinned] = useState<LatLng>();
  const [locationResults, setLocationResults] = useState<{
    keyword: string;
    locations: LocationResult[];
  } | null>(null);
  // 다시 검색하거나 입력을 바꾸면 이전 검색 결과는 버림
  const searchId = useRef(0);
  const mainRef = useRef<HTMLElement>(null);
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

  /**
   * 위치를 가리지 않는 지도 영역(검색창 아래 ~ 목록 시트 위) 가운데로 이동
   * - 목록 시트가 펼쳐져 있으면 화면 아래 40%가 가려짐 → 지도 가운데로 옮기면 핀이 시트에 숨음
   */
  const panToVisible = useCallback(
    (map: kakao.maps.Map, position: kakao.maps.LatLng) => {
      const main = mainRef.current;
      if (!main) return map.panTo(position);
      const width = main.clientWidth;
      const height = main.clientHeight;
      const top = 80; // 검색창
      const bottom = sheet === "expanded" ? height * 0.6 : height - 130; // 시트 / 접힌 시트 + 하단 탭
      const point = map.getProjection().containerPointFromCoords(position);
      map.panBy(point.x - width / 2, point.y - (top + bottom) / 2);
    },
    [sheet],
  );

  // 카드가 열려 있으면 닫기만 (닫으려고 누른 곳으로 핀이 옮겨지지 않게)
  const handleMapClick = useCallback(
    (map: kakao.maps.Map, { latLng }: kakao.maps.event.MouseEvent) => {
      if (Date.now() - markerClickedAt.current < 500) return;
      if (locationResults) {
        setLocationResults(null);
        return;
      }
      if (selectedId !== null) {
        setSelectedId(null);
        return;
      }
      setPinned({ lat: latLng.getLat(), lng: latLng.getLng() });
      panToVisible(map, latLng);
    },
    [selectedId, locationResults, panToVisible],
  );

  const moveToMyLocation = ({ latitude, longitude }: GeolocationCoordinates) => {
    setCurrentLocation({ lat: latitude, lng: longitude });
    mapRef.current?.panTo(new kakao.maps.LatLng(latitude, longitude));
  };

  const myLocationButton = <MyLocationButton onLocate={moveToMyLocation} />;

  const changeKeyword = (value: string) => {
    searchId.current++;
    setKeyword(value);
    setLocationResults(null);
  };

  const goToShopSearch = (query: string) =>
    router.push(query ? `/shop/search?keyword=${encodeURIComponent(query)}` : "/shop/search");

  // 지역 · 역 결과가 있으면 검색창 아래에 띄우고, 없으면 바로 샵 이름 검색
  async function search(value: string) {
    const query = value.trim();
    const id = ++searchId.current;
    const locations = query && mapRef.current ? await searchAreas(query) : [];
    if (id !== searchId.current) return;
    if (!locations.length) return goToShopSearch(query);
    setLocationResults({ keyword: query, locations });
  }

  const selectLocation = (location: LocationResult) => {
    setLocationResults(null);
    setKeyword(location.name);
    setSelectedId(null);
    setPinned({ lat: location.position.getLat(), lng: location.position.getLng() });
    if (mapRef.current) panToVisible(mapRef.current, location.position);
  };

  return (
    <main
      ref={mainRef}
      className="fixed inset-x-0 top-[env(safe-area-inset-top)] mx-auto h-[var(--app-height)] w-full max-w-[480px] overflow-hidden"
    >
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
        {pinned && <LocationPin position={pinned} />}
        {displayedShops.map((shop) => (
          <MapShop
            key={shop.shopId}
            position={{ lat: shop.latitude, lng: shop.longitude }}
            rating={shop.reviewCount > 0 ? shop.averageRating : null}
            name={shop.shopName}
            onPressStart={() => {
              markerClickedAt.current = Date.now();
            }}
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
          onChange={changeKeyword}
          onBack={() => router.back()}
          onSearch={(value) => void search(value)}
        />
        {locationResults && (
          <MapLocationResults
            {...locationResults}
            onSelect={selectLocation}
            onSearchShops={() => goToShopSearch(locationResults.keyword)}
          />
        )}
      </div>

      <ShopListSheet
        state={selected ? "hidden" : sheet}
        onStateChange={setSheet}
        floating={myLocationButton}
        fullHeader={
          <div className="px-medium">
            <SearchField
              variant="plain"
              value={keyword}
              onChange={changeKeyword}
              onBack={() => setSheet("expanded")}
              onSearch={(value) => {
                // 위치 결과는 지도 위에 뜨니까 지도가 보이게 내린 뒤 검색
                setSheet("expanded");
                void search(value);
              }}
              placeholder="샵 이름 / 지역 검색"
            />
          </div>
        }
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
