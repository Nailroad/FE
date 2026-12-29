"use client";

import Image from "next/image";
import type { HTMLAttributes, MouseEventHandler, ReactNode } from "react";

import HeartIcon from "@/components/icons/HeartIcon";
import StarFillIcon from "@/components/icons/StarFillIcon";

type ShopCardProps = HTMLAttributes<HTMLElement> & {
  imageSrc: string;
  imageAlt: string;
  name: ReactNode;
  address: ReactNode;
  openLabel?: ReactNode;
  rating?: ReactNode;
  showLike?: boolean;
  reviewCount?: ReactNode;
  liked?: boolean;
  onLikeClick?: MouseEventHandler<HTMLButtonElement>;
  selected?: boolean;
  imageUnoptimized?: boolean;
  likeDisabled?: boolean;
  /** 하트 대신 오른쪽 위에 둘 것 (예: 견적 샵 선택 체크) */
  trailing?: ReactNode;
};

export default function ShopCard({
  imageSrc,
  imageAlt,
  name,
  address,
  openLabel,
  rating,
  reviewCount,
  liked = false,
  onLikeClick,
  selected = false,
  imageUnoptimized,
  likeDisabled,
  showLike = true,
  trailing,
  className = "",
  ...props
}: ShopCardProps) {
  return (
    <article
      className={`gap-medium2 rounded-medium p-medium flex h-[114px] w-full items-start border ${selected ? "border-[#ed5564] bg-[#fff3f5]" : "bg-gray-0 border-gray-300"} ${className}`}
      {...props}
    >
      <Image
        src={imageSrc}
        alt={imageAlt}
        unoptimized={imageUnoptimized ?? /^https?:/i.test(imageSrc)}
        width={80}
        height={80}
        className="rounded-medium size-20 shrink-0 object-cover"
      />
      <div className="gap-medium flex min-w-0 flex-1 flex-col">
        <div className="flex flex-col">
          <h3 className="typo-heading2-semibold truncate text-gray-900">{name}</h3>
          <p className="typo-body1-medium truncate text-gray-600">{address}</p>
        </div>
        <div className="gap-medium flex items-center text-gray-900">
          {openLabel ? <span className="typo-body2-medium">{openLabel}</span> : null}
          {rating != null && (
            <span className="gap-xsmall flex items-center">
              <StarFillIcon size={16} className="text-[#ed5564]" />
              <span className="typo-body2-medium">{rating}</span>
              {reviewCount ? (
                <span className="typo-body2-medium text-gray-600">({reviewCount})</span>
              ) : null}
            </span>
          )}
        </div>
      </div>
      {trailing}
      {!trailing && showLike && (
        <button
          type="button"
          className="shrink-0 text-gray-900"
          aria-label={liked ? "Remove like" : "Add like"}
          aria-pressed={liked}
          disabled={likeDisabled}
          onClick={onLikeClick}
        >
          {/* TODO: 찜 전 하트 → 흰 카드용 검은 선 하트 SVG 받으면 교체 */}
          <HeartIcon size={24} active={liked} />
        </button>
      )}
    </article>
  );
}
