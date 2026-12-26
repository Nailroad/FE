"use client";

import { useInfiniteQuery } from "@tanstack/react-query";

import { getShops } from "@/apis/shop";
import { MOCK_QUOTE_SHOPS } from "@/mocks/quote";

import { useAuthSession } from "./useAuthSession";

/** 지정 샵 검색 */
export function useShopSearch(query: string) {
  const session = useAuthSession();
  const auth = session.data;
  const keyword = query.trim();
  return useInfiniteQuery({
    queryKey: ["shops", "quote-search", auth?.user.userId, keyword],
    enabled: Boolean(auth && keyword),
    initialPageParam: undefined as number | undefined,
    queryFn: async ({ pageParam }) => {
      const page = await getShops({ keyword, cursor: pageParam, size: 20 }, auth!.accessToken);
      // TODO(mock): 서버에 데이터가 생기면 삭제
      if (
        process.env.NEXT_PUBLIC_USE_MOCK_FALLBACK === "true" &&
        pageParam === undefined &&
        page.items.length === 0 &&
        !page.hasNext
      ) {
        const items = MOCK_QUOTE_SHOPS.filter(
          (shop) => shop.shopName.includes(keyword) || shop.shopAddress.includes(keyword),
        );
        return { ...page, items, size: items.length };
      }
      return page;
    },
    getNextPageParam: ({ hasNext, nextCursor }) =>
      hasNext ? (nextCursor ?? undefined) : undefined,
  });
}
