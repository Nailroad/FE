/*
 * 샵 상세 - 가격 정보 탭 (메뉴명 · 가격 목록)
 */

import type { ShopDetail } from "@/types/shop";

export default function PriceTab({ shop }: { shop: ShopDetail }) {
  return (
    <section className="gap-large px-medium flex flex-col pt-7">
      <h2 className="typo-heading2-semibold text-gray-900">가격 정보</h2>
      {shop.prices.length > 0 ? (
        <ul className="flex flex-col gap-5">
          {shop.prices.map((price) => (
            <li
              key={price.shopPriceId ?? price.serviceName}
              className="gap-medium flex items-center justify-between"
            >
              <span className="typo-body1-semibold min-w-0 break-all text-gray-600">
                {price.serviceName}
              </span>
              <span className="typo-body1-bold shrink-0 text-gray-900">
                {price.servicePrice.toLocaleString()}원
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="typo-body2-medium text-gray-600">등록된 가격 정보가 없어요.</p>
      )}
    </section>
  );
}
