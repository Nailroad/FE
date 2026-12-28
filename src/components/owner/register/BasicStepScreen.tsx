/*
 * 사장님 페이지 - 기본 정보 등록 (1/4)
 * 화면 전체 - 상단 + 기본 정보 섹션들 + 하단 다음 버튼 (/my/shop/register/basic)
 */
"use client";

import { useRouter } from "next/navigation";

import Button from "@/components/common/Button";
import BasicInfoSection from "@/components/owner/basic/BasicInfoSection";
import ShopRegisterHeader from "@/components/owner/register/ShopRegisterHeader";
import { useShopRegister } from "@/components/owner/register/ShopRegisterProvider";
import { getBasicInfoError } from "@/components/owner/shopInfo";
import BottomActionBar from "@/components/quote/BottomActionBar";
import { useShopManagementActions } from "@/hooks/useOwnerShopManagement";

/**
 * 샵 정보 등록 1/4 기본 정보 (피그마 샵 정보 등록)
 * - 운영자 승인 후 마이페이지 "샵 정보 등록하기"로 진입
 * - 다음 버튼: 사진 1장 이상 + 영업정보 + 매장 연락처 + 매장 소개 (이벤트 · 편의시설은 선택)
 */
export default function BasicStepScreen() {
  const router = useRouter();
  const { shopId, basic, setBasic, savedBasic, photosReadOnly } = useShopRegister();
  const actions = useShopManagementActions(shopId);

  const validationError = getBasicInfoError(basic);
  const canNext = validationError === null;
  async function next() {
    try {
      await actions.save({ type: "basic", value: basic, original: savedBasic });
      setBasic(null);
      router.push("/my/shop/register/price");
    } catch {}
  }

  return (
    <main className="bg-gray-0 flex flex-1 flex-col">
      <ShopRegisterHeader step={1} total={4} />

      <div className="p-medium gap-large flex flex-col">
        <h1 className="typo-heading1-semibold text-gray-900">기본 정보</h1>
        <fieldset disabled={actions.isPending}>
          <BasicInfoSection value={basic} onChange={setBasic} photosReadOnly={photosReadOnly} />
        </fieldset>
      </div>

      <BottomActionBar>
        {validationError && (
          <p role="status" className="typo-body2-medium text-gray-600">
            {validationError}
          </p>
        )}
        {actions.error && (
          <p role="alert" className="typo-body2-medium text-red-500">
            {actions.error.message}
          </p>
        )}
        <Button loading={actions.isPending} disabled={!canNext} onClick={next}>
          다음
        </Button>
      </BottomActionBar>
    </main>
  );
}
