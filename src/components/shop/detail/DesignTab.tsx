/*
 * 샵 상세 - 디자인 탭 (디자인 페이지와 같은 2열 카드)
 */
"use client";

import DesignMasonry from "@/components/design/DesignMasonry";
import type { ShopDetail } from "@/types/shop";

export default function DesignTab({ shop }: { shop: ShopDetail }) {
  const designs = shop.designs.map((design) => ({ ...design, id: -Math.abs(design.id) }));

  return (
    <div className="pt-medium">
      {designs.length > 0 ? (
        <DesignMasonry designs={designs} bookmarkDisabled />
      ) : (
        <p className="typo-body2-medium px-medium text-gray-600">등록된 디자인이 없어요.</p>
      )}
    </div>
  );
}
