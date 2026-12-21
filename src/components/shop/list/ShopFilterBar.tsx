/*
 * 샵 목록 - 정렬 드롭다운 + 영업중 필터 칩
 */
"use client";

import { useEffect, useRef, useState } from "react";

import Chip from "@/components/common/Chip";
import NavArrowDownIcon from "@/components/icons/NavArrowDownIcon";
import type { ShopSort } from "@/types/shop";

export const SORT_OPTIONS: { value: ShopSort; label: string }[] = [
  { value: "DISTANCE", label: "거리순" },
  { value: "LATEST", label: "최신순" },
  { value: "RATING", label: "별점순" },
  { value: "REVIEW_COUNT", label: "리뷰 많은순" },
];

type ShopFilterBarProps = {
  sort: ShopSort;
  onSortChange: (sort: ShopSort) => void;
  openOnly: boolean;
  onOpenOnlyChange: (openOnly: boolean) => void;
  /** 검색 화면은 지도 위치가 없어서 거리순 빼기 */
  sortOptions?: typeof SORT_OPTIONS;
};

export default function ShopFilterBar({
  sort,
  onSortChange,
  openOnly,
  onOpenOnlyChange,
  sortOptions = SORT_OPTIONS,
}: ShopFilterBarProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = sortOptions.find((option) => option.value === sort) ?? sortOptions[0];

  // 메뉴 밖을 누르면 닫기
  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  return (
    <div className="px-medium py-small2 flex items-center gap-1">
      <div ref={ref} className="relative">
        <Chip
          aria-haspopup="listbox"
          aria-expanded={open}
          rightIcon={<NavArrowDownIcon size={20} />}
          onClick={() => setOpen((prev) => !prev)}
          className="cursor-pointer"
        >
          {current.label}
        </Chip>
        {/* TODO: 드롭다운 메뉴 규격 확인 */}
        {open && (
          <ul
            role="listbox"
            className="rounded-medium absolute top-full left-0 z-30 mt-1 flex min-w-full flex-col overflow-hidden border border-gray-300 bg-white py-1 shadow-[0_4px_12px_0_rgba(0,0,0,0.08)]"
          >
            {sortOptions.map((option) => (
              <li key={option.value}>
                <button
                  type="button"
                  role="option"
                  aria-selected={option.value === sort}
                  onClick={() => {
                    onSortChange(option.value);
                    setOpen(false);
                  }}
                  className={`typo-body2-medium w-full cursor-pointer px-3 py-2 text-left whitespace-nowrap ${
                    option.value === sort ? "text-gray-900" : "text-gray-500"
                  }`}
                >
                  {option.label}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <Chip selected={openOnly} onClick={() => onOpenOnlyChange(!openOnly)} className="cursor-pointer">
        영업중
      </Chip>
    </div>
  );
}
