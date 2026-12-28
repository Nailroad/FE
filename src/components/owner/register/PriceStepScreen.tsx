/*
 * 사장님 페이지 - 가격 정보 등록 (2/4)
 * 화면 전체 - 상단 + 시술 메뉴 섹션 + 하단 다음 버튼 (/my/shop/register/price)
 */
"use client";

import { useRouter } from "next/navigation";

import Button from "@/components/common/Button";
import PriceInfoSection from "@/components/owner/price/PriceInfoSection";
import ShopRegisterHeader from "@/components/owner/register/ShopRegisterHeader";
import { useShopRegister } from "@/components/owner/register/ShopRegisterProvider";
import { hasValidMenu } from "@/components/owner/shopInfo";
import BottomActionBar from "@/components/quote/BottomActionBar";
import { useShopManagementActions } from "@/hooks/useOwnerShopManagement";

/**
 * 샵 정보 등록 2/4 가격 정보
 * - 다음 버튼: 메뉴명 + 가격을 다 쓴 줄이 1개 이상
 */
export default function PriceStepScreen() {
  const router = useRouter();
  const { shopId, menus, setMenus } = useShopRegister();
  const actions = useShopManagementActions(shopId);
  const canNext = hasValidMenu(menus);
  async function next() {
    try {
      await actions.save({ type: "price", value: menus });
      setMenus(null);
      router.push("/my/shop/register/design");
    } catch {}
  }

  return (
    <main className="bg-gray-0 flex w-full min-w-0 flex-1 flex-col">
      <ShopRegisterHeader step={2} total={4} />

      <div className="p-medium gap-large flex flex-col">
        <h1 className="typo-heading1-semibold text-gray-900">가격 정보</h1>
        <fieldset disabled={actions.isPending} className="w-full min-w-0">
          <PriceInfoSection value={menus} onChange={setMenus} />
        </fieldset>
      </div>

      <BottomActionBar>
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
