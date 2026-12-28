/*
 * 사장님 페이지 - 디자이너 등록 (4/4)
 * 화면 전체 - 상단 + 디자이너 섹션 + 하단 등록 완료 버튼 (/my/shop/register/designer)
 */
"use client";

import { useRouter } from "next/navigation";

import Button from "@/components/common/Button";
import DesignerInfoSection from "@/components/owner/designer/DesignerInfoSection";
import ShopRegisterHeader from "@/components/owner/register/ShopRegisterHeader";
import { useShopRegister } from "@/components/owner/register/ShopRegisterProvider";
import BottomActionBar from "@/components/quote/BottomActionBar";

/**
 * 샵 정보 등록 4/4 디자이너
 * - 등록 완료 버튼: 디자이너 1명 이상
 * - 등록 완료 → 마이페이지 (replace: 뒤로가기로 등록 화면에 안 돌아오게)
 */
export default function DesignerStepScreen() {
  const router = useRouter();
  const { designers, completedSteps } = useShopRegister();

  return (
    <main className="bg-gray-0 flex w-full min-w-0 flex-1 flex-col">
      <ShopRegisterHeader step={4} total={4} />

      <div className="p-medium gap-large flex flex-col">
        <h1 className="typo-heading1-semibold text-gray-900">디자이너</h1>
        <DesignerInfoSection
          value={designers}
          onAdd={() => router.push("/my/shop/register/designer/new")}
          onEdit={(id) => router.push(`/my/shop/register/designer/${id}`)}
        />
      </div>

      <BottomActionBar>
        {designers.length === 0 ? (
          <p role="status" className="typo-body2-medium text-gray-600">
            디자이너를 1명 이상 등록해주세요.
          </p>
        ) : completedSteps < 4 ? (
          <p role="status" className="typo-body2-medium text-gray-600">
            샵 등록 완료 상태를 확인하지 못했어요. 다시 접속한 후 확인해 주세요.
          </p>
        ) : null}
        <Button
          disabled={designers.length === 0 || completedSteps < 4}
          onClick={() => router.replace("/my")}
        >
          등록 완료
        </Button>
      </BottomActionBar>
    </main>
  );
}
