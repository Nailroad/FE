/*
 * 샵 탭 메인
 * - 지도 + 샵 말풍선, 위에 검색창, 아래 목록 시트
 * - 말풍선을 누르면 시트를 내리고 샵 카드 표시 / 지도 빈 곳을 누르면 다시 시트
 */
"use client";

import { useRouter } from "next/navigation";
import { useCallback, useRef, useState } from "react";

import ShopCard from "@/components/common/ShopCard";
import KakaoMap, { type LatLng } from "@/components/quote/map/KakaoMap";
import MapShop from "@/components/quote/map/MapShop";
import MyLocationButton from "@/components/quote/map/MyLocationButton";
import SearchField from "@/components/quote/SearchField";
import { MOCK_DEFAULT_CENTER } from "@/mocks/quote";

import ShopFilterBar from "./ShopFilterBar";
import ShopListCard from "./ShopListCard";
import ShopListSheet, { type SheetState } from "./ShopListSheet";
import { useShopList } from "./useShopList";

export default function ShopMapScreen() {
  const router = useRouter();
  const [center, setCenter] = useState<LatLng>(MOCK_DEFAULT_CENTER);
  const [sheet, setSheet] = useState<Exclude<SheetState, "hidden">>("expanded");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [keyword, setKeyword] = useState("");
  const mapRef = useRef<kakao.maps.Map | null>(null);
  // 말풍선을 누를 때 지도 클릭도 같이 들어오는 경우 무시
  const markerClickedAt = useRef(0);

  const { shops, sort, setSort, openOnly, setOpenOnly, changeLike } = useShopList({ center });
  const selected = shops.find((shop) => shop.shopId === selectedId);

  const handleCreate = useCallback((map: kakao.maps.Map) => {
    mapRef.current = map;
  }, []);

  // TODO: 지도 범위(south / north / west / east)로 GET /shops
  const handleIdle = useCallback((map: kakao.maps.Map) => {
    const c = map.getCenter();
    setCenter({ lat: c.getLat(), lng: c.getLng() });
  }, []);

  const handleMapClick = useCallback(() => {
    if (Date.now() - markerClickedAt.current < 300) return;
    setSelectedId(null);
  }, []);

  const moveToMyLocation = ({ latitude, longitude }: GeolocationCoordinates) => {
    mapRef.current?.panTo(new kakao.maps.LatLng(latitude, longitude));
  };

  const myLocationButton = <MyLocationButton onLocate={moveToMyLocation} />;

  return (
    <main className="fixed inset-x-0 top-0 mx-auto h-dvh w-full max-w-[480px] overflow-hidden">
      <KakaoMap
        center={MOCK_DEFAULT_CENTER}
        level={5}
        className="size-full"
        onCreate={handleCreate}
        onIdle={handleIdle}
        onClick={handleMapClick}
      >
        {shops.map((shop) => (
          <MapShop
            key={shop.shopId}
            position={{ lat: shop.latitude, lng: shop.longitude }}
            rating={shop.averageRating}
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
        <ul className="px-medium">
          {shops.map((shop) => (
            <li key={shop.shopId}>
              <ShopListCard shop={shop} onLikeChange={changeLike} />
            </li>
          ))}
        </ul>
        {shops.length === 0 && (
          <p className="typo-body2-medium px-medium py-10 text-center text-gray-600">
            조건에 맞는 샵이 없어요.
          </p>
        )}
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
            imageSrc={selected.imageUrls[0]}
            imageAlt={selected.shopName}
            name={selected.shopName}
            address={selected.shopAddress}
            openLabel={selected.status === "OPERATING" ? "영업중" : "휴무중"}
            rating={selected.averageRating}
            reviewCount={selected.reviewCount.toLocaleString()}
            liked={selected.isLiked}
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
