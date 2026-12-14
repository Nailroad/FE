"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import Button from "@/components/common/Button";
import ShopCard from "@/components/common/ShopCard";
import BottomActionBar from "@/components/quote/BottomActionBar";
import { useQuote } from "@/components/quote/QuoteProvider";
import QuoteTitle from "@/components/quote/QuoteTitle";
import QuoteTopBar from "@/components/quote/QuoteTopBar";
import SearchField from "@/components/quote/SearchField";
import { useShopSearch } from "@/hooks/useShopSearch";
import { MOCK_QUOTE_SHOPS } from "@/mocks/quote";

/**
 * 3B. 지정 샵: 샵 검색·선택 (피그마 8283)
 * - 검색어를 치면 이름 / 주소로 걸러서 카드 목록, 검색어 없으면 목록·버튼 없음
 * - 카드는 하나만 선택, 선택한 샵이 목록에 있어야 버튼 활성
 * - 돌아왔을 때 선택한 샵이 보이게 그 샵 이름으로 검색어 채움
 */
export default function QuoteShopScreen() {
  const router = useRouter();
  const { draft, update } = useQuote();

  const [query, setQuery] = useState(
    () => MOCK_QUOTE_SHOPS.find((shop) => shop.id === draft.shopId)?.name ?? "",
  );
  const [selectedId, setSelectedId] = useState(draft.shopId);
  // TODO: 찜 API
  const [likedIds, setLikedIds] = useState<number[]>([]);

  const shops = useShopSearch(query);
  const canNext = shops.some((shop) => shop.id === selectedId);

  const toggleLike = (id: number) =>
    setLikedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const handleNext = () => {
    update({ shopId: selectedId });
    router.push("/quote/schedule");
  };

  return (
    <main className="bg-gray-0 flex flex-1 flex-col">
      <QuoteTopBar />

      <div className="flex flex-col gap-8">
        <QuoteTitle>{"견적 요청할 샵을\n선택해주세요."}</QuoteTitle>

        <div className="gap-xlarge flex flex-col">
          <div className="px-medium">
            <SearchField
              variant="plain"
              value={query}
              onChange={setQuery}
              placeholder="샵 이름 / 지역 검색"
            />
          </div>

          {shops.length > 0 && (
            <ul className="px-medium gap-medium2 flex flex-col">
              {shops.map((shop) => (
                <li key={shop.id}>
                  <ShopCard
                    imageSrc={shop.image.src}
                    imageAlt={shop.name}
                    name={shop.name}
                    address={shop.address}
                    openLabel={shop.isOpen ? "영업중" : undefined}
                    rating={shop.rating}
                    reviewCount={shop.reviewCount.toLocaleString()}
                    liked={likedIds.includes(shop.id)}
                    onLikeClick={(e) => {
                      e.stopPropagation(); // 하트 누를 땐 카드 선택 안 되게
                      toggleLike(shop.id);
                    }}
                    selected={shop.id === selectedId}
                    onClick={() => setSelectedId(shop.id)}
                    className="cursor-pointer"
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {shops.length > 0 && (
        <BottomActionBar>
          <Button disabled={!canNext} onClick={handleNext}>
            이 샵으로 요청하기
          </Button>
        </BottomActionBar>
      )}
    </main>
  );
}
