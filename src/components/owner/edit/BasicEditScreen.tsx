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
import { saveBasicInfo } from "@/components/owner/ownerShopSave";
import SaveError from "@/components/owner/SaveError";
import { isBasicInfoValid } from "@/components/owner/shopInfo";
import { useSaveAction } from "@/components/owner/useSaveAction";
import BottomActionBar from "@/components/quote/BottomActionBar";

/**
 * - 고친 값은 이 화면에만 있다가 저장을 눌러야 반영 (저장 없이 탭 이동 / 뒤로가기 시 버림)
 * - 저장 버튼: 바뀐 게 있고 필수값이 채워져 있을 때
 * - 저장: PATCH /shops/{shopId} (새 사진은 먼저 업로드)
 * - TODO: 저장 완료 안내
 */
export default function BasicEditScreen() {
  const { target, basic, setBasic } = useShopEdit();
  const { draft, setDraft, dirty, save } = useEditDraft(basic, async (value) =>
    setBasic(await saveBasicInfo(target, value)),
  );
  const { run, pending, error } = useSaveAction();

  return (
    <main className="bg-gray-0 flex flex-1 flex-col">
      <ShopEditHeader tab="basic" />

      <div className="p-medium">
        <BasicInfoSection value={draft} onChange={setDraft} />
      </div>

      <BottomActionBar>
        <SaveError message={error} />
        <Button disabled={!dirty || !isBasicInfoValid(draft) || pending} onClick={() => run(save)}>
          저장
        </Button>
      </BottomActionBar>
    </main>
  );
}
