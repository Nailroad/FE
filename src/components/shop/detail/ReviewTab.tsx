/*
 * 샵 상세 - 리뷰 탭
 * 리뷰 수 + 평균 별점 / 점수별 막대 + 리뷰 목록 (사진 가로 스크롤)
 */

import Image from "next/image";

import StarFillIcon from "@/components/icons/StarFillIcon";
import type { ShopDetail } from "@/types/shop";

function Stars({ rating, size, className = "" }: { rating: number; size: number; className?: string }) {
  return (
    <span aria-label={`별점 ${rating}점`} className={`flex items-center ${className}`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <StarFillIcon
          key={star}
          size={size}
          className={star <= Math.round(rating) ? "text-[#ed5564]" : "text-gray-300"}
        />
      ))}
    </span>
  );
}

export default function ReviewTab({ shop }: { shop: ShopDetail }) {
  const maxCount = Math.max(...shop.ratingCounts);

  return (
    <div className="pt-small flex flex-col">
      <section className="gap-medium2 px-medium flex flex-col">
        <h2 className="typo-body1-semibold flex gap-1 text-gray-900">
          리뷰 <span>{shop.reviewCount.toLocaleString()}</span>
        </h2>

        <div className="rounded-medium2 flex h-[137px] items-center bg-gray-50">
          <div className="flex flex-1 flex-col items-center gap-1">
            <p className="typo-title1-bold text-gray-900">{shop.averageRating}</p>
            <Stars rating={shop.averageRating} size={16} className="gap-1" />
          </div>

          <span aria-hidden="true" className="h-14 w-px bg-gray-300" />

          <ul className="flex flex-1 flex-col items-center gap-1">
            {shop.ratingCounts.map((count, index) => {
              const top = count === maxCount && count > 0;
              const color = top ? "text-[#ed5564]" : "text-gray-500";
              return (
                <li key={index} className="gap-medium flex items-center">
                  <span className={`typo-caption1-medium w-[21.5px] text-right ${color}`}>
                    {5 - index}점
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
        {shop.reviews.map((review) => (
          <li key={review.id} className="px-medium">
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
                      <Image src={src} alt={`리뷰 사진 ${index + 1}`} fill sizes="120px" className="object-cover" />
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
    </div>
  );
}
