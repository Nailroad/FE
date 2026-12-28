/*
 * 샵 목록 - GET /shops 무한 스크롤 + 정렬 / 영업중
 */
"use client";

import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";

import { getShops } from "@/apis/shop";
import { useAuthSession } from "@/hooks/useAuthSession";
import type { ShopSort, ShopStatus } from "@/types/shop";

const PAGE_SIZE = 20;

export type MapBounds = { south: number; north: number; west: number; east: number };

export function useShopList({
  keyword = "",
  initialSort = "DISTANCE",
  bounds,
  enabled = true,
}: {
  keyword?: string;
  initialSort?: ShopSort;
  /** 지도 범위 (있어야 정렬이 적용됨) */
  bounds?: MapBounds;
  enabled?: boolean;
} = {}) {
  const [sort, setSort] = useState<ShopSort>(initialSort);
  const [openOnly, setOpenOnly] = useState(false);

  // 로그인 확인이 끝난 뒤 요청 (로그인이면 찜 여부가 같이 옴)
  const session = useAuthSession();
  const accessToken = session.isError ? undefined : session.data?.accessToken;

  const status: ShopStatus | undefined = openOnly ? "OPERATING" : undefined;
  const filters = { keyword: keyword.trim() || undefined, status, sort, ...bounds };

  const query = useInfiniteQuery({
    queryKey: ["shops", session.data?.user.userId, filters],
    queryFn: ({ pageParam, signal }) =>
      getShops({ ...filters, cursor: pageParam, size: PAGE_SIZE }, accessToken, signal),
    staleTime: 30_000,
    initialPageParam: undefined as number | undefined,
    getNextPageParam: (lastPage) =>
      lastPage.hasNext ? (lastPage.nextCursor ?? undefined) : undefined,
    enabled: enabled && !session.isPending,
    // 지도를 움직이는 동안 목록이 비었다 채워지는 깜빡임 방지
    placeholderData: (previous, query) =>
      query?.queryKey[1] === session.data?.user.userId &&
      (query?.queryKey[2] as typeof filters | undefined)?.status === status &&
      (query?.queryKey[2] as typeof filters | undefined)?.keyword === filters.keyword
        ? keepPreviousData(previous)
        : undefined,
  });

  const shops = useMemo(() => {
    return query.data?.pages.flatMap((page) => page.items) ?? [];
  }, [query.data]);

  return { ...query, shops, sort, setSort, openOnly, setOpenOnly };
}
