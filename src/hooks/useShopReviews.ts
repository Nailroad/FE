import { useInfiniteQuery, useQuery } from "@tanstack/react-query";

import { getShopReviews, getShopReviewSummary } from "@/apis/shop";

const PAGE_SIZE = 10;

/** 샵 리뷰 목록 무한 스크롤 (최신순) */
export function useShopReviews(shopId: number) {
  return useInfiniteQuery({
    queryKey: ["shop-reviews", shopId],
    queryFn: ({ pageParam }) => getShopReviews(shopId, { cursor: pageParam, size: PAGE_SIZE }),
    initialPageParam: undefined as number | undefined,
    getNextPageParam: (lastPage) =>
      lastPage.hasNext ? (lastPage.nextCursor ?? undefined) : undefined,
  });
}

/** 샵 리뷰 요약 */
export function useShopReviewSummary(shopId: number) {
  return useQuery({
    queryKey: ["shop-review-summary", shopId],
    queryFn: () => getShopReviewSummary(shopId),
  });
}
