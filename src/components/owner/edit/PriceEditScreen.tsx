/*
 * 사장님 페이지 - 샵 정보 수정 > 가격 정보 탭
 * 화면 전체 - 상단 탭 + 시술 메뉴 섹션 + 하단 저장 버튼 (/my/shop/edit/price)
 */
"use client";

import Button from "@/components/common/Button";
import ShopEditHeader from "@/components/owner/edit/ShopEditHeader";
import { useShopEdit } from "@/components/owner/edit/ShopEditProvider";
import { useEditDraft } from "@/components/owner/edit/useEditDraft";
import PriceInfoSection from "@/components/owner/price/PriceInfoSection";
import { hasValidMenu } from "@/components/owner/shopInfo";
import BottomActionBar from "@/components/quote/BottomActionBar";

/**
 * - 저장을 눌러야 반영 (저장 없이 나가면 버림)
 * - TODO: 저장 API (PATCH /shops/{shopId} prices, 반만 쓴 줄은 빼고 저장)
 */
export default function PriceEditScreen() {
  const { menus, setMenus } = useShopEdit();
  const { draft, setDraft, dirty, save } = useEditDraft(menus, setMenus);

  return (
    <main className="bg-gray-0 flex flex-1 flex-col">
      <ShopEditHeader tab="price" />

      <div className="p-medium">
        <PriceInfoSection value={draft} onChange={setDraft} />
      </div>

      <BottomActionBar>
        <Button disabled={!dirty || !hasValidMenu(draft)} onClick={save}>
          저장
        </Button>
      </BottomActionBar>
    </main>
  );
}
