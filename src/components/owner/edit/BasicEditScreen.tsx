/*
 * 사장님 페이지 - 샵 정보 수정 > 기본 정보 탭
 * 화면 전체 - 상단 탭 + 기본 정보 섹션들 + 하단 저장 버튼 (/my/shop/edit/basic)
 */
"use client";

import Button from "@/components/common/Button";
import BasicInfoSection from "@/components/owner/basic/BasicInfoSection";
import ShopEditHeader from "@/components/owner/edit/ShopEditHeader";
import { useShopEdit } from "@/components/owner/edit/ShopEditProvider";
import { useEditDraft } from "@/components/owner/edit/useEditDraft";
import { isBasicInfoValid } from "@/components/owner/shopInfo";
import BottomActionBar from "@/components/quote/BottomActionBar";
import { useShopManagementActions } from "@/hooks/useOwnerShopManagement";

/**
 * - 고친 값은 이 화면에만 있다가 저장을 눌러야 반영 (저장 없이 탭 이동 / 뒤로가기 시 버림)
 * - 저장 버튼: 바뀐 게 있고 필수값이 채워져 있을 때
 */
export default function BasicEditScreen() {
  const { shopId, savedBasic, photosReadOnly, showSavedToast } = useShopEdit();
  const actions = useShopManagementActions(shopId);
  const { draft, setDraft, dirty, save } = useEditDraft(savedBasic, async (value) => {
    await actions.save({ type: "basic", value, original: savedBasic });
    showSavedToast();
  });

  return (
    <main className="bg-gray-0 flex flex-1 flex-col">
      <ShopEditHeader tab="basic" />

      <div className="p-medium">
        <fieldset disabled={actions.isPending}>
          <BasicInfoSection value={draft} onChange={setDraft} photosReadOnly={photosReadOnly} />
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
          disabled={!dirty || !isBasicInfoValid(draft)}
          onClick={save}
        >
          저장
        </Button>
      </BottomActionBar>
    </main>
  );
}
