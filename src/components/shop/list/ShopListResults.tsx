/*
 * 샵 목록 본문 - 불러오는 중 / 실패 / 빈 목록 / 카드 목록 + 바닥에 닿으면 다음 페이지
 */
"use client";

import { useEffect, useRef } from "react";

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

  const message = isPending
    ? "불러오는 중..."
    : isError
      ? "샵을 불러오지 못했어요."
      : shops.length === 0
        ? emptyText
        : null;

  if (message) {
    return (
      <p
        role={isError ? "alert" : "status"}
        className={isPending ? "sr-only" : "typo-body2-medium px-medium py-10 text-center text-gray-600"}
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
    </>
  );
}
