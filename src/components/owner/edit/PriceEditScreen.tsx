/*
 * 사장님 페이지 - 샵 정보 수정 > 가격 정보 탭
 * 화면 전체 - 상단 탭 + 시술 메뉴 섹션 + 하단 저장 버튼 (/my/shop/edit/price)
 */
"use client";

import Button from "@/components/common/Button";
import ShopEditHeader from "@/components/owner/edit/ShopEditHeader";
import { useShopEdit } from "@/components/owner/edit/ShopEditProvider";
import { useEditDraft } from "@/components/owner/edit/useEditDraft";
import { savePrices } from "@/components/owner/ownerShopSave";
import PriceInfoSection from "@/components/owner/price/PriceInfoSection";
import SaveError from "@/components/owner/SaveError";
import { hasValidMenu } from "@/components/owner/shopInfo";
import { useSaveAction } from "@/components/owner/useSaveAction";
import BottomActionBar from "@/components/quote/BottomActionBar";

/**
 * - 저장을 눌러야 반영 (저장 없이 나가면 버림)
 * - 저장: PATCH /shops/{shopId} prices (반만 쓴 줄은 빼고 저장)
 */
export default function PriceEditScreen() {
  const { target, menus, setMenus } = useShopEdit();
  const { draft, setDraft, dirty, save } = useEditDraft(menus, async (value) => {
    await savePrices(target, value);
    setMenus(value);
  });
  const { run, pending, error } = useSaveAction();

  return (
    <main className="bg-gray-0 flex flex-1 flex-col">
      <ShopEditHeader tab="price" />

      <div className="p-medium">
        <PriceInfoSection value={draft} onChange={setDraft} />
      </div>

      <BottomActionBar>
        <SaveError message={error} />
        <Button disabled={!dirty || !hasValidMenu(draft) || pending} onClick={() => run(save)}>
          저장
        </Button>
      </BottomActionBar>
    </main>
  );
}
