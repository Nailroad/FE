/*
 * 샵 상세 - 리뷰 탭
 * 리뷰 수 + 평균 별점 / 점수별 막대 (리뷰 요약 API) + 리뷰 목록 (무한 스크롤, 사진 가로 스크롤)
 */
"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

import LoadingIndicator from "@/components/common/LoadingIndicator";
import StarFillIcon from "@/components/icons/StarFillIcon";
import { useShopReviews, useShopReviewSummary } from "@/hooks/useShopReviews";
import type { ShopDetail } from "@/types/shop";

const EMPTY_COUNTS = [5, 4, 3, 2, 1].map((rating) => ({ rating, count: 0 }));

function Stars({ rating, size, className = "" }: { rating: number | null; size: number; className?: string }) {
  return (
    <span aria-label={rating === null ? "등록된 리뷰 없음" : `별점 ${rating}점`} className={`flex items-center ${className}`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <StarFillIcon
          key={star}
          size={size}
          className={rating !== null && star <= Math.round(rating) ? "text-[#ed5564]" : "text-gray-300"}
        />
      ))}
    </span>
  );
}

export default function ReviewTab({ shop }: { shop: ShopDetail }) {
  const { data: summary } = useShopReviewSummary(shop.shopId);
  const reviewsQuery = useShopReviews(shop.shopId);
  const { hasNextPage, isFetchingNextPage, fetchNextPage } = reviewsQuery;
  const reviews = reviewsQuery.data?.pages.flatMap((page) => page.items) ?? [];
  const sentinelRef = useRef<HTMLDivElement>(null);

  // 요약을 받기 전에는 샵 상세의 값으로
  const totalCount = summary?.totalCount ?? shop.reviewCount;
  const averageRating = summary?.averageRating ?? shop.averageRating;
  const ratingCounts = summary?.ratingCounts ?? EMPTY_COUNTS;
  const maxCount = Math.max(...ratingCounts.map(({ count }) => count));

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasNextPage) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !isFetchingNextPage) fetchNextPage();
      },
      { rootMargin: "300px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  return (
    <div className="pt-small flex flex-col">
      <section className="gap-medium2 px-medium flex flex-col">
        <h2 className="typo-body1-semibold flex gap-1 text-gray-900">
          리뷰 <span>{totalCount.toLocaleString()}</span>
        </h2>

        <div className="rounded-medium2 flex h-[137px] items-center bg-gray-50">
          <div className="flex flex-1 flex-col items-center gap-1">
            <p className="typo-title1-bold text-gray-900">{averageRating}</p>
            <Stars rating={averageRating} size={16} className="gap-1" />
          </div>

          <span aria-hidden="true" className="h-14 w-px bg-gray-300" />

          <ul className="flex flex-1 flex-col items-center gap-1">
            {ratingCounts.map(({ rating, count }) => {
              const top = count === maxCount && count > 0;
              const color = top ? "text-[#ed5564]" : "text-gray-500";
              return (
                <li key={rating} className="gap-medium flex items-center">
                  <span className={`typo-caption1-medium w-[21.5px] text-right ${color}`}>
                    {rating}점
                  </span>
                  <span className="relative h-1.5 w-[91px] overflow-hidden rounded-full bg-gray-200">
                    <span
                      className={`absolute inset-y-0 left-0 rounded-full ${top ? "bg-[#ed5564]" : "bg-gray-400"}`}
                      style={{ width: maxCount ? `${(count / maxCount) * 100}%` : 0 }}
                    />
                  </span>
                  <span className={`typo-caption1-semibold w-3.5 ${color}`}>{count}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <ul className="flex flex-col">
        {reviews.map((review) => (
          <li key={review.reviewId} className="px-medium">
            <article className="gap-medium2 py-6 flex flex-col border-b border-gray-300">
              <div className="gap-medium flex items-center">
                <span aria-hidden="true" className="size-8 shrink-0 rounded-full bg-gray-200" />
                <div className="gap-small flex min-w-0 flex-col">
                  <p className="typo-body2-semibold truncate text-gray-900">{review.nickname}</p>
                  <Stars rating={review.rating} size={12} />
                </div>
              </div>

              {review.imageUrls.length > 0 && (
                <ul className="gap-medium -mx-4 flex px-4 overflow-x-auto [scrollbar-width:none]">
                  {review.imageUrls.map((src, index) => (
                    <li
                      key={src}
                      className="rounded-medium relative size-[120px] shrink-0 overflow-hidden bg-gray-200"
                    >
                      <Image src={src} alt={`리뷰 사진 ${index + 1}`} fill sizes="120px" unoptimized className="object-cover" />
                    </li>
                  ))}
                </ul>
              )}

              <p className="typo-body2-medium break-all whitespace-pre-line text-gray-900">
                {review.content}
              </p>
            </article>
          </li>
        ))}
      </ul>
      {reviewsQuery.isPending ? (
        <LoadingIndicator message="리뷰를 불러오고 있어요." />
      ) : reviewsQuery.isError ? (
        <p className="typo-body2-medium px-medium py-10 text-center text-gray-600">
          리뷰를 불러오지 못했어요.
        </p>
      ) : (
        reviews.length === 0 && (
          <p className="typo-body2-medium px-medium py-10 text-center text-gray-600">
            아직 리뷰가 없어요.
          </p>
        )
      )}
      <div ref={sentinelRef} aria-hidden="true" />
    </div>
  );
}
