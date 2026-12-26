/*
 * 사장님 페이지 - 샵 정보 등록 · 수정 공통
 * 내 샵 조회 → 승인 확인 → 샵 상세 조회까지 끝나면 화면을 그림 (등록 · 수정 Provider에서 감쌈)
 */
"use client";

import { useQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";

import { getShop } from "@/apis/shop";
import ContentNotice from "@/components/common/ContentNotice";
import { useAuthSession } from "@/hooks/useAuthSession";
import { useOwnerShop } from "@/hooks/useOwnerShop";
import type { OwnerShopResponse, ShopDetailResponse } from "@/types/shop";

export type OwnerShopData = {
  accessToken: string;
  owner: OwnerShopResponse;
  detail: ShopDetailResponse;
};

/** 샵 수정 · 디자이너 API는 승인된 샵만 가능해서 승인 전에는 안내만 */
export default function OwnerShopLoader({
  children,
}: {
  children: (data: OwnerShopData) => ReactNode;
}) {
  const session = useAuthSession();
  const accessToken = session.data?.accessToken;
  const ownerShop = useOwnerShop();
  const owner = ownerShop.data;
  const approved = owner?.approvalStatus === "APPROVED";

  const detail = useQuery({
    queryKey: ["owner-shop-detail", owner?.shopId],
    queryFn: () => getShop(owner!.shopId, accessToken),
    enabled: approved && !!accessToken,
    retry: false,
    // 등록 · 수정 화면은 처음 값으로만 쓰니까 들어올 때마다 새로 받음
    gcTime: 0,
  });

  const notice = (message: string, onRetry?: () => void) => (
    <main className="bg-gray-0 flex flex-1 flex-col justify-center">
      <ContentNotice message={message} onRetry={onRetry} error={!!onRetry} />
    </main>
  );

  if (session.isPending) return notice("불러오는 중이에요.");
  if (!accessToken) return notice("로그인이 필요해요.");
  if (ownerShop.isPending) return notice("샵 정보를 불러오는 중이에요.");
  // 다시 받기만 실패한 거면 (값은 있음) 고치던 화면 유지
  if (!owner) return notice("샵 정보를 불러오지 못했어요.", () => ownerShop.refetch());
  if (!approved) return notice("입점 승인 후 샵 정보를 등록할 수 있어요.");
  if (detail.isPending) return notice("샵 정보를 불러오는 중이에요.");
  if (!detail.data) return notice("샵 정보를 불러오지 못했어요.", () => detail.refetch());

  return children({ accessToken, owner, detail: detail.data });
}
