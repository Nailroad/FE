/*
 * 샵 목록 본문 - 불러오는 중 / 실패 / 빈 목록 / 카드 목록 + 바닥에 닿으면 다음 페이지
 */
"use client";

import { useEffect, useRef } from "react";

import LoadingIndicator from "@/components/common/LoadingIndicator";
import { Skeleton, SkeletonGroup } from "@/components/common/Skeleton";
import HeartIcon from "@/components/icons/HeartIcon";
import StarFillIcon from "@/components/icons/StarFillIcon";
import type { ShopListItem } from "@/types/shop";

import ShopListCard from "./ShopListCard";

type ShopListResultsProps = {
  shops: ShopListItem[];
  isPending: boolean;
  isError: boolean;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  fetchNextPage: () => void;
  onLikeChange: (shopId: number, liked: boolean) => void;
  emptyText: string;
};

export default function ShopListResults({
  shops,
  isPending,
  isError,
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage,
  onLikeChange,
  emptyText,
}: ShopListResultsProps) {
  const sentinelRef = useRef<HTMLDivElement>(null);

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

  if (isPending && shops.length === 0) {
    return (
      <SkeletonGroup className="px-medium overflow-hidden">
        {Array.from({ length: 2 }, (_, index) => (
          <div key={index} className="gap-medium flex flex-col border-b border-gray-300 py-4">
            <div className="gap-small flex flex-col">
              <div className="flex items-center justify-between">
                <Skeleton className="h-5 w-36" />
                <HeartIcon className="opacity-50" />
              </div>
              <div className="gap-medium flex items-center">
                <Skeleton className="h-4 w-12" />
                <div className="flex items-center gap-0.5">
                  <StarFillIcon size={16} className="text-gray-300" />
                  <Skeleton className="h-4 w-14" />
                </div>
              </div>
            </div>
            <div className="gap-medium flex">
              <Skeleton className="h-[120px] w-[156px] shrink-0" />
              <Skeleton className="h-[120px] w-[156px] shrink-0" />
            </div>
          </div>
        ))}
      </SkeletonGroup>
    );
  }

  const message = shops.length === 0 ? (isError ? "샵을 불러오지 못했어요." : emptyText) : null;

  if (message) {
    return (
      <p
        role={isError ? "alert" : "status"}
        className="typo-body2-medium px-medium py-10 text-center text-gray-600"
      >
        {message}
      </p>
    );
  }

  return (
    <>
      <ul className="px-medium">
        {shops.map((shop) => (
          <li key={shop.shopId}>
            <ShopListCard shop={shop} onLikeChange={onLikeChange} />
          </li>
        ))}
      </ul>
      <div ref={sentinelRef} aria-hidden="true" />
      {isFetchingNextPage && <LoadingIndicator message="샵을 더 불러오고 있어요." />}
    </>
  );
}
