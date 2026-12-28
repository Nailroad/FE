/*
 * 샵 검색 결과
 * 검색창 + 정렬 · 영업중 + 샵 목록 (GET /shops keyword)
 */
"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import SearchField from "@/components/quote/SearchField";
import { useShopLike } from "@/hooks/useShopLike";

import ShopFilterBar, { SORT_OPTIONS } from "./ShopFilterBar";
import ShopListResults from "./ShopListResults";
import { useShopList } from "./useShopList";

// 검색 화면은 지도 위치가 없어서 거리순 제외
const SEARCH_SORT_OPTIONS = SORT_OPTIONS.filter((option) => option.value !== "DISTANCE");

export default function ShopSearchScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlKeyword = searchParams.get("keyword") ?? "";
  const [input, setInput] = useState(urlKeyword);
  const [keyword, setKeyword] = useState(input);

  // 화면이 숨겨진 채 유지되다 다른 검색어로 다시 열리면 주소의 검색어로 맞춤
  const [shownUrlKeyword, setShownUrlKeyword] = useState(urlKeyword);
  if (urlKeyword !== shownUrlKeyword) {
    setShownUrlKeyword(urlKeyword);
    setInput(urlKeyword);
    setKeyword(urlKeyword);
  }

  // TODO: 지도 범위 없이 보내면 정렬이 적용되지 않음 (백엔드 확인 필요)
  const list = useShopList({ keyword, initialSort: "LATEST" });
  const { shops, sort, setSort, openOnly, setOpenOnly } = list;
  const changeLike = useShopLike();

  const search = (value: string) => {
    setKeyword(value);
    router.replace(
      value.trim() ? `/shop/search?keyword=${encodeURIComponent(value.trim())}` : "/shop/search",
    );
  };

  return (
    <main className="flex min-h-[var(--app-height)] flex-col bg-white pt-4">
      <div className="px-medium">
        <SearchField
          variant="plain"
          value={input}
          onChange={(value) => {
            setInput(value);
            if (!value) search("");
          }}
          onSearch={search}
          onBack={() => router.replace("/shop")}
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

      <ShopListResults
        shops={shops}
        isPending={list.isPending}
        isError={list.isError}
        hasNextPage={list.hasNextPage}
        isFetchingNextPage={list.isFetchingNextPage}
        fetchNextPage={list.fetchNextPage}
        onLikeChange={changeLike}
        emptyText="검색 결과가 없어요."
      />
    </main>
  );
}
