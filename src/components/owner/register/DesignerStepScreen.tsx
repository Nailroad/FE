/*
 * 사장님 페이지 - 디자이너 등록 (4/4)
 * 화면 전체 - 상단 + 디자이너 섹션 + 하단 등록 완료 버튼 (/my/shop/register/designer)
 */
"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import Button from "@/components/common/Button";
import DesignerInfoSection from "@/components/owner/designer/DesignerInfoSection";
import ShopRegisterHeader from "@/components/owner/register/ShopRegisterHeader";
import { useShopRegister } from "@/components/owner/register/ShopRegisterProvider";
import BottomActionBar from "@/components/quote/BottomActionBar";

/**
 * 샵 정보 등록 4/4 디자이너
 * - 등록 완료 버튼: 디자이너 1명 이상
 * - 디자이너는 추가 / 수정 화면의 확인에서 바로 저장됨
 * - 등록 완료 → 내 샵 정보 새로 받고 마이페이지 (replace: 뒤로가기로 등록 화면에 안 돌아오게)
 */
export default function DesignerStepScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { designers } = useShopRegister();

  const finish = () => {
    queryClient.invalidateQueries({ queryKey: ["owner-shop"] });
    router.replace("/my");
  };

  return (
    <main className="bg-gray-0 flex flex-1 flex-col">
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
        <Button disabled={designers.length === 0} onClick={finish}>
          등록 완료
        </Button>
      </BottomActionBar>
    </main>
  );
}
