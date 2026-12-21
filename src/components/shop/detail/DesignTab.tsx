/*
 * 샵 상세 - 디자인 탭 (디자인 페이지와 같은 2열 카드)
 */
"use client";

import { useState } from "react";

import DesignMasonry from "@/components/design/DesignMasonry";
import type { ShopDetail } from "@/types/shop";

export default function DesignTab({ shop }: { shop: ShopDetail }) {
  // TODO: 디자인 찜 API 연결 (지금은 화면에서만 토글)
  const [designs, setDesigns] = useState(shop.designs);

  const changeBookmark = (id: number, bookmarked: boolean) =>
    setDesigns((prev) => prev.map((design) => (design.id === id ? { ...design, bookmarked } : design)));

  return (
    <div className="pt-medium">
      {designs.length > 0 ? (
        <DesignMasonry designs={designs} onBookmarkChange={changeBookmark} />
      ) : (
        <p className="typo-body2-medium px-medium text-gray-600">등록된 디자인이 없어요.</p>
      )}
    </div>
  );
}
