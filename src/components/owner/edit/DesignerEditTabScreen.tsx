/*
 * 사장님 페이지 - 샵 정보 수정 > 디자이너 탭
 * 화면 전체 - 상단 탭 + 디자이너 카드 목록 (/my/shop/edit/designer)
 */
"use client";

import { useRouter } from "next/navigation";

import DesignerInfoSection from "@/components/owner/designer/DesignerInfoSection";
import ShopEditHeader from "@/components/owner/edit/ShopEditHeader";
import { useShopEdit } from "@/components/owner/edit/ShopEditProvider";

/** 디자이너는 추가 / 수정 화면의 "확인"이 곧 저장이라 탭 저장 버튼 없음 (API도 디자이너별) */
export default function DesignerEditTabScreen() {
  const router = useRouter();
  const { designers } = useShopEdit();

  return (
    <main className="bg-gray-0 flex w-full min-w-0 flex-1 flex-col">
      <ShopEditHeader tab="designer" />

      <div className="p-medium">
        <DesignerInfoSection
          value={designers}
          onAdd={() => router.push("/my/shop/edit/designer/new")}
          onEdit={(id) => router.push(`/my/shop/edit/designer/${id}`)}
        />
      </div>
    </main>
  );
}
