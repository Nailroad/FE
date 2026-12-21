/*
 * 샵 목록 상태 - 정렬 / 영업중 / 검색어 / 찜 (목업 기준)
 * TODO: GET /shops (keyword, 지도 범위, sort) + 찜 API로 교체. 영업중 필터는 API에 없음
 */
"use client";

import { useMemo, useState } from "react";

import { MOCK_SHOPS } from "@/mocks/shop";
import type { ShopListItem, ShopSort } from "@/types/shop";

type LatLng = { lat: number; lng: number };

// 거리 비교용 (정확한 m가 아니라 순서만 필요)
const distanceOf = (shop: ShopListItem, from: LatLng) =>
  (shop.latitude - from.lat) ** 2 + (shop.longitude - from.lng) ** 2;

export function useShopList({
  keyword = "",
  initialSort = "DISTANCE",
  center,
}: {
  keyword?: string;
  initialSort?: ShopSort;
  center?: LatLng;
} = {}) {
  const [shops, setShops] = useState(MOCK_SHOPS);
  const [sort, setSort] = useState<ShopSort>(initialSort);
  const [openOnly, setOpenOnly] = useState(false);

  const visibleShops = useMemo(() => {
    const word = keyword.trim();
    const filtered = shops.filter(
      (shop) =>
        (!openOnly || shop.status === "OPERATING") &&
        (!word || shop.shopName.includes(word) || shop.shopAddress.includes(word)),
    );

    return [...filtered].sort((a, b) => {
      switch (sort) {
        case "RATING":
          return b.averageRating - a.averageRating;
        case "REVIEW_COUNT":
          return b.reviewCount - a.reviewCount;
        case "DISTANCE":
          return center ? distanceOf(a, center) - distanceOf(b, center) : 0;
        case "LATEST":
          return b.shopId - a.shopId;
      }
    });
  }, [shops, keyword, openOnly, sort, center]);

  const changeLike = (shopId: number, liked: boolean) =>
    setShops((prev) =>
      prev.map((shop) =>
        shop.shopId === shopId
          ? { ...shop, isLiked: liked, likeCount: shop.likeCount + (liked ? 1 : -1) }
          : shop,
      ),
    );

  return { shops: visibleShops, sort, setSort, openOnly, setOpenOnly, changeLike };
}
