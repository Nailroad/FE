/*
 * 샵 상세 (피그마 핸드오프 > 샵 > 샵 상세)
 * 위쪽 정보 + 탭 5개(기본 정보 / 가격 정보 / 디자인 / 디자이너 / 리뷰) + 아래 찜 · 견적 요청 바
 */
"use client";

import { notFound, useParams, useRouter } from "next/navigation";
import { useState } from "react";

import { ApiError } from "@/apis/client";
import TopBar from "@/components/common/TopBar";
import NavArrowBackIcon from "@/components/icons/NavArrowBackIcon";
import { useShopDetail } from "@/hooks/useShopDetail";
import { useShopLike } from "@/hooks/useShopLike";
import { MOCK_SHOP_EXTRAS } from "@/mocks/shop";
import type { ShopDetail } from "@/types/shop";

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
  const id = Number(shopId);
  const { data, isPending, error } = useShopDetail(id);
  const changeLike = useShopLike();

  const [tab, setTab] = useState<ShopDetailTab>("basic");

  if (!Number.isInteger(id) || id === 0) notFound();
  if (error instanceof ApiError && error.status === 404) notFound();

  const topBar = (
    <TopBar
      left={
        <button
          type="button"
          aria-label="뒤로 가기"
          onClick={() => router.back()}
          className="cursor-pointer"
        >
          <NavArrowBackIcon />
        </button>
      }
    />
  );

  if (!data) {
    return (
      <main className="flex min-h-dvh flex-col bg-white">
        {topBar}
        <p className="typo-body2-medium py-10 text-center text-gray-600">
          {isPending ? "불러오는 중..." : "샵 정보를 불러오지 못했어요."}
        </p>
      </main>
    );
  }

  // TODO: 샵 디자인 조회 API 연동 후 목데이터 제거
  // TODO(mock): 서버에 데이터가 생기면 삭제
  const isMock = data.shopId < 0;
  const shop: ShopDetail = { ...data, designs: isMock ? [] : MOCK_SHOP_EXTRAS.designs };
  const Panel = TAB_PANELS[tab];

  return (
    <main className="flex min-h-dvh flex-col bg-white">
      {topBar}

      <div className="flex flex-col gap-8">
        <ShopDetailHeader shop={shop} />

        <div className="flex flex-col">
          <div aria-hidden="true" className="h-2 bg-gray-100" />
          <ShopDetailTabs value={tab} onChange={setTab} />
          <div role="tabpanel" className="pb-6">
            {isMock && tab === "review" ? (
              <p className="typo-body2-medium px-medium py-10 text-center text-gray-600">
                아직 리뷰가 없어요.
              </p>
            ) : (
              <Panel shop={shop} />
            )}
          </div>
        </div>
      </div>

      <ShopDetailBottomBar
        shopId={shop.shopId}
        liked={shop.isLiked}
        onLikeChange={(liked) => changeLike(shop.shopId, liked)}
      />
    </main>
  );
}
