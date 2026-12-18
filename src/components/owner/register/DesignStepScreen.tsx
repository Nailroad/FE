/*
 * 사장님 페이지 - 디자인 등록 (3/4)
 * 화면 전체 - 상단 + 포트폴리오 섹션 + 하단 다음 버튼 (/my/shop/register/design)
 */
"use client";

import { useRouter } from "next/navigation";

import Button from "@/components/common/Button";
import DesignInfoSection from "@/components/owner/design/DesignInfoSection";
import ShopRegisterHeader from "@/components/owner/register/ShopRegisterHeader";
import { useShopRegister } from "@/components/owner/register/ShopRegisterProvider";
import BottomActionBar from "@/components/quote/BottomActionBar";

/**
 * 샵 정보 등록 3/4 디자인
 * - 다음 버튼: 포트폴리오 사진 1장 이상
 * - TODO: 단계별 저장 API
 */
export default function DesignStepScreen() {
  const router = useRouter();
  const { portfolio, setPortfolio } = useShopRegister();

  return (
    <main className="bg-gray-0 flex flex-1 flex-col">
      <ShopRegisterHeader step={3} total={4} />

      <div className="p-medium gap-large flex flex-col">
        <div className="gap-small flex flex-col">
          <h1 className="typo-heading1-semibold text-gray-900">디자인</h1>
          <p className="typo-body2-medium text-gray-600">
            드래그하여 고객 화면에 노출되는 순서를 변경할 수 있어요
          </p>
        </div>
        <DesignInfoSection value={portfolio} onChange={setPortfolio} />
      </div>

      <BottomActionBar>
        <Button
          disabled={portfolio.length === 0}
          onClick={() => router.push("/my/shop/register/designer")}
        >
          다음
        </Button>
      </BottomActionBar>
    </main>
  );
}
