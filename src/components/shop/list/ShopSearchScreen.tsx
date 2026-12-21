/*
 * 샵 검색 결과 (피그마 핸드오프 > 샵: Frame 8300)
 * 검색창 + 정렬 · 영업중 + 샵 목록 (샵 이름 / 주소로 거름)
 */
"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import SearchField from "@/components/quote/SearchField";

import ShopFilterBar, { SORT_OPTIONS } from "./ShopFilterBar";
import ShopListCard from "./ShopListCard";
import { useShopList } from "./useShopList";

// 검색 화면은 지도 위치가 없어서 거리순 제외
const SEARCH_SORT_OPTIONS = SORT_OPTIONS.filter((option) => option.value !== "DISTANCE");

export default function ShopSearchScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [input, setInput] = useState(searchParams.get("keyword") ?? "");
  const [keyword, setKeyword] = useState(input);

  const { shops, sort, setSort, openOnly, setOpenOnly, changeLike } = useShopList({
    keyword,
    initialSort: "LATEST",
  });

  const search = (value: string) => {
    setKeyword(value);
    router.replace(
      value.trim() ? `/shop/search?keyword=${encodeURIComponent(value.trim())}` : "/shop/search",
    );
  };

  return (
    <main className="flex min-h-dvh flex-col bg-white pt-4">
      <div className="px-medium">
        <SearchField
          variant="plain"
          value={input}
          onChange={(value) => {
            setInput(value);
            if (!value) search("");
          }}
          onSearch={search}
          placeholder="샵 이름 / 지역 검색"
        />
      </div>

      <ShopFilterBar
        sort={sort}
        onSortChange={setSort}
        openOnly={openOnly}
        onOpenOnlyChange={setOpenOnly}
        sortOptions={SEARCH_SORT_OPTIONS}
      />

      {shops.length > 0 ? (
        <ul className="px-medium">
          {shops.map((shop) => (
            <li key={shop.shopId}>
              <ShopListCard shop={shop} onLikeChange={changeLike} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="typo-body2-medium px-medium py-10 text-center text-gray-600">
          검색 결과가 없어요.
        </p>
      )}
    </main>
  );
}
