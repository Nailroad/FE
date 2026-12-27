/*
 * 샵 목록 카드 (피그마 Card/ShopPreview)
 * 샵 이름 + 찜 / 영업중 · 별점 / 사진 가로 스크롤. 카드를 누르면 샵 상세
 */
"use client";

import Image from "next/image";
import Link from "next/link";

import defaultPhoto from "@/assets/images/default_photo.png";
import HeartIcon from "@/components/icons/HeartIcon";
import StarFillIcon from "@/components/icons/StarFillIcon";
import type { ShopListItem } from "@/types/shop";

type ShopListCardProps = {
  shop: ShopListItem;
  onLikeChange: (shopId: number, liked: boolean) => void;
};

export default function ShopListCard({ shop, onLikeChange }: ShopListCardProps) {
  return (
    <article className="gap-medium relative flex flex-col border-b border-gray-300 py-4">
      <div className="gap-small flex flex-col">
        <div className="gap-large flex items-center">
          {/* after로 카드 전체를 눌리는 영역으로 (찜 버튼 · 사진 스크롤은 위로 올림) */}
          <Link
            href={`/shop/${shop.shopId}`}
            className="typo-heading2-semibold min-w-0 flex-1 truncate text-black after:absolute after:inset-0"
          >
            {shop.shopName}
          </Link>
          <button
            type="button"
            disabled={shop.shopId < 0}
            aria-pressed={shop.isLiked}
            aria-label={shop.isLiked ? "찜 해제" : "찜하기"}
            onClick={() => onLikeChange(shop.shopId, !shop.isLiked)}
            className="relative z-10 flex shrink-0 cursor-pointer items-center"
          >
            {/* TODO: 찜 수는 API에 없어서 숨김 */}
            <HeartIcon active={shop.isLiked} />
          </button>
        </div>
        <p className="gap-medium flex items-center text-gray-900">
          <span className="typo-body2-medium">
            {shop.status === "OPERATING" ? "영업중" : "휴무중"}
          </span>
          <span className="flex items-center gap-0.5">
            <StarFillIcon size={16} className="text-[#ed5564]" />
            <span className="typo-body2-medium">{shop.averageRating}</span>
            <span className="typo-body2-medium text-gray-600">
              ({shop.reviewCount.toLocaleString()})
            </span>
          </span>
        </p>
      </div>

      <ul className="gap-medium relative z-10 -mr-4 flex [scrollbar-width:none] overflow-x-auto pr-4">
        {(shop.imageUrls.length ? shop.imageUrls : [defaultPhoto.src]).map((src, index) => (
          <li
            key={src}
            className="rounded-medium relative h-[120px] w-[156px] shrink-0 overflow-hidden bg-gray-200"
          >
            <Link
              href={`/shop/${shop.shopId}`}
              tabIndex={-1}
              aria-hidden="true"
              className="absolute inset-0"
            >
              <Image
                src={src}
                alt={`${shop.shopName} 사진 ${index + 1}`}
                fill
                sizes="156px"
                unoptimized
                className="object-cover"
              />
            </Link>
          </li>
        ))}
      </ul>
    </article>
  );
}
