"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import defaultPhoto from "@/assets/images/default_photo.png";
import Button from "@/components/common/Button";
import ShopCard from "@/components/common/ShopCard";
import BottomActionBar from "@/components/quote/BottomActionBar";
import { useQuote } from "@/components/quote/QuoteProvider";
import QuoteTitle from "@/components/quote/QuoteTitle";
import QuoteTopBar from "@/components/quote/QuoteTopBar";
import SearchField from "@/components/quote/SearchField";
import { useShopLike } from "@/hooks/useShopLike";
import { useShopSearch } from "@/hooks/useShopSearch";

export default function QuoteShopScreen() {
  const router = useRouter();
  const { draft, update } = useQuote();
  const [query, setQuery] = useState(draft.shopName ?? "");
  const [selectedId, setSelectedId] = useState(draft.shopId);
  const search = useShopSearch(query);
  const changeLike = useShopLike();
  const shops = search.data?.pages.flatMap((page) => page.items) ?? [];
  const selected = shops.find((shop) => shop.shopId === selectedId && shop.shopId > 0);

  return (
    <main className="bg-gray-0 flex flex-1 flex-col">
      <QuoteTopBar />
      <div className="flex flex-col gap-8">
        <QuoteTitle>{"견적 요청할 샵을\n선택해주세요."}</QuoteTitle>
        <div className="px-medium gap-medium2 flex flex-col">
          <SearchField
            variant="plain"
            value={query}
            onChange={setQuery}
            placeholder="샵 이름 검색"
          />
          {query.trim() && search.isPending && <p role="status">샵을 검색하고 있어요.</p>}
          {search.isError && (
            <button type="button" onClick={() => search.refetch()} className="underline">
              검색하지 못했어요. 다시 시도
            </button>
          )}
          {query.trim() && search.isSuccess && !shops.length && (
            <p role="status">검색 결과가 없어요.</p>
          )}
          {shops.map((shop) => (
            <ShopCard
              key={shop.shopId}
              imageSrc={shop.imageUrls[0] || defaultPhoto.src}
              imageAlt={shop.shopName}
              imageUnoptimized
              name={shop.shopName}
              address={shop.shopAddress}
              openLabel={shop.status === "OPERATING" ? "영업중" : undefined}
              rating={shop.averageRating}
              reviewCount={shop.reviewCount.toLocaleString()}
              liked={shop.isLiked}
              likeDisabled={shop.shopId < 0}
              onLikeClick={(event) => {
                event.stopPropagation();
                if (shop.shopId > 0) changeLike(shop.shopId, !shop.isLiked);
              }}
              selected={shop.shopId === selectedId}
              onClick={() => {
                if (shop.shopId > 0) setSelectedId(shop.shopId);
              }}
              className={shop.shopId > 0 ? "cursor-pointer" : "opacity-60"}
            />
          ))}
          {search.hasNextPage && (
            <Button disabled={search.isFetchingNextPage} onClick={() => search.fetchNextPage()}>
              더보기
            </Button>
          )}
        </div>
      </div>
      <BottomActionBar>
        <Button
          disabled={!selected || search.isError}
          onClick={() => {
            if (!selected) return;
            update({ shopId: selected.shopId, shopName: selected.shopName });
            router.push("/quote/schedule");
          }}
        >
          이 샵으로 요청하기
        </Button>
      </BottomActionBar>
    </main>
  );
}
