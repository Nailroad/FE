"use client";

import { useRouter } from "next/navigation";

import Button from "@/components/common/Button";
import ContentNotice from "@/components/common/ContentNotice";
import ShopRegisterHeader from "@/components/owner/register/ShopRegisterHeader";
import { useShopRegister } from "@/components/owner/register/ShopRegisterProvider";
import BottomActionBar from "@/components/quote/BottomActionBar";

export default function DesignStepScreen() {
  const router = useRouter();
  const { completedSteps } = useShopRegister();

  return (
    <main className="bg-gray-0 flex flex-1 flex-col">
      <ShopRegisterHeader step={3} total={4} />
      <div className="p-medium">
        <h1 className="typo-heading1-semibold text-gray-900">디자인</h1>
        <ContentNotice message="디자인 등록 및 조회 기능을 준비 중이에요." />
      </div>
      <BottomActionBar>
        <Button
          disabled={completedSteps < 3}
          onClick={() => router.push("/my/shop/register/designer")}
        >
          다음
        </Button>
      </BottomActionBar>
    </main>
  );
}
