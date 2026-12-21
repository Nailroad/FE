/*
 * 샵 상세 (피그마 핸드오프 > 샵 > 샵 상세)
 * 위쪽 정보 + 탭 5개(기본 정보 / 가격 정보 / 디자인 / 디자이너 / 리뷰) + 아래 찜 · 견적 요청 바
 */
"use client";

import { notFound, useParams, useRouter } from "next/navigation";
import { useState } from "react";

import TopBar from "@/components/common/TopBar";
import NavArrowBackIcon from "@/components/icons/NavArrowBackIcon";
import { findMockShopDetail } from "@/mocks/shop";

import BasicInfoTab from "./BasicInfoTab";
import DesignerTab from "./DesignerTab";
import DesignTab from "./DesignTab";
import PriceTab from "./PriceTab";
import ReviewTab from "./ReviewTab";
import ShopDetailBottomBar from "./ShopDetailBottomBar";
import ShopDetailHeader from "./ShopDetailHeader";
import ShopDetailTabs, { type ShopDetailTab } from "./ShopDetailTabs";

const TAB_PANELS = {
  basic: BasicInfoTab,
  price: PriceTab,
  design: DesignTab,
  designer: DesignerTab,
  review: ReviewTab,
};

export default function ShopDetailScreen() {
  const router = useRouter();
  const { shopId } = useParams<{ shopId: string }>();
  // TODO: 샵 상세 조회 API (GET /shops/{shopId})
  const shop = findMockShopDetail(Number(shopId));

  const [tab, setTab] = useState<ShopDetailTab>("basic");
  // TODO: 찜 API (PUT / DELETE /shops/{shopId}/like)
  const [liked, setLiked] = useState(shop?.isLiked ?? false);

  if (!shop) notFound();

  const Panel = TAB_PANELS[tab];
  const likeCount = shop.likeCount + (liked === shop.isLiked ? 0 : liked ? 1 : -1);

  return (
    <main className="flex min-h-dvh flex-col bg-white">
      <TopBar
        left={
          <button type="button" aria-label="뒤로 가기" onClick={() => router.back()} className="cursor-pointer">
            <NavArrowBackIcon />
          </button>
        }
      />

      <div className="flex flex-col gap-8">
        <ShopDetailHeader shop={shop} />

        <div className="flex flex-col">
          <div aria-hidden="true" className="h-2 bg-gray-100" />
          <ShopDetailTabs value={tab} onChange={setTab} />
          <div role="tabpanel" className="pb-6">
            <Panel shop={shop} />
          </div>
        </div>
      </div>

      <ShopDetailBottomBar liked={liked} likeCount={likeCount} onLikeChange={setLiked} />
    </main>
  );
}
