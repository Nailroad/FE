/*
 * 사장님 페이지 - 가격 정보 등록 (2/4)
 * 화면 전체 - 상단 + 시술 메뉴 섹션 + 하단 다음 버튼 (/my/shop/register/price)
 */
"use client";

import { useRouter } from "next/navigation";

import Button from "@/components/common/Button";
import { savePrices } from "@/components/owner/ownerShopSave";
import PriceInfoSection from "@/components/owner/price/PriceInfoSection";
import ShopRegisterHeader from "@/components/owner/register/ShopRegisterHeader";
import { useShopRegister } from "@/components/owner/register/ShopRegisterProvider";
import SaveError from "@/components/owner/SaveError";
import { hasValidMenu } from "@/components/owner/shopInfo";
import { useSaveAction } from "@/components/owner/useSaveAction";
import BottomActionBar from "@/components/quote/BottomActionBar";

/**
 * 샵 정보 등록 2/4 가격 정보
 * - 다음 버튼: 메뉴명 + 가격을 다 쓴 줄이 1개 이상
 * - 다음 = 저장 (PATCH /shops/{shopId} prices, 반만 쓴 줄은 빼고 저장)
 */
export default function PriceStepScreen() {
  const router = useRouter();
  const { target, menus, setMenus } = useShopRegister();
  const { run, pending, error } = useSaveAction();
  const canNext = hasValidMenu(menus);

  return (
    <main className="bg-gray-0 flex flex-1 flex-col">
      <ShopRegisterHeader step={2} total={4} />

      <div className="p-medium gap-large flex flex-col">
        <h1 className="typo-heading1-semibold text-gray-900">가격 정보</h1>
        <PriceInfoSection value={menus} onChange={setMenus} />
      </div>

      <BottomActionBar>
        <SaveError message={error} />
        <Button
          disabled={!canNext || pending}
          onClick={() =>
            run(async () => {
              await savePrices(target, menus);
              router.push("/my/shop/register/design");
            })
          }
        >
          다음
        </Button>
      </BottomActionBar>
    </main>
  );
}
