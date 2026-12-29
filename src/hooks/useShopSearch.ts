"use client";

import { useInfiniteQuery } from "@tanstack/react-query";

import { getShops } from "@/apis/shop";

import { useAuthSession } from "./useAuthSession";

/** 지정 샵 검색 */
export function useShopSearch(query: string) {
  const session = useAuthSession();
  const auth = session.data;
  const keyword = query.trim();
  return useInfiniteQuery({
    queryKey: ["shops", auth?.user.userId, "quote-search", keyword],
    enabled: Boolean(auth && keyword),
    initialPageParam: undefined as number | undefined,
    queryFn: ({ pageParam }) =>
      getShops({ keyword, cursor: pageParam, size: 20 }, auth!.accessToken),
    getNextPageParam: ({ hasNext, nextCursor }) =>
      hasNext ? (nextCursor ?? undefined) : undefined,
  });
}
