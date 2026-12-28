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
import { useShopManagementActions } from "@/hooks/useOwnerShopManagement";

/**
 * - 저장을 눌러야 반영 (저장 없이 나가면 버림)
 */
export default function PriceEditScreen() {
  const { shopId, menus, showSavedToast } = useShopEdit();
  const actions = useShopManagementActions(shopId);
  const { draft, setDraft, dirty, save } = useEditDraft(menus, async (value) => {
    await actions.save({ type: "price", value });
    showSavedToast();
  });

  return (
    <main className="bg-gray-0 flex w-full min-w-0 flex-1 flex-col">
      <ShopEditHeader tab="price" />

      <div className="p-medium">
        <fieldset disabled={actions.isPending} className="w-full min-w-0">
          <PriceInfoSection value={draft} onChange={setDraft} />
        </fieldset>
      </div>

      <BottomActionBar>
        {actions.error && (
          <p role="alert" className="typo-body2-medium text-red-500">
            {actions.error.message}
          </p>
        )}
        <Button
          loading={actions.isPending}
          disabled={!dirty || !hasValidMenu(draft)}
          onClick={save}
        >
          저장
        </Button>
      </BottomActionBar>
    </main>
  );
}
