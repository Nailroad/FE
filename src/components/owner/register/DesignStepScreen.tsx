/*
 * 사장님 페이지 - 디자인 등록 (3/4)
 * 화면 전체 - 상단 + 포트폴리오 섹션 + 하단 다음 버튼 (/my/shop/register/design)
 */
"use client";

import { useRouter } from "next/navigation";

import Button from "@/components/common/Button";
import DesignInfoSection from "@/components/owner/design/DesignInfoSection";
import { registerDesign } from "@/components/owner/ownerShopSave";
import ShopRegisterHeader from "@/components/owner/register/ShopRegisterHeader";
import { useShopRegister } from "@/components/owner/register/ShopRegisterProvider";
import SaveError from "@/components/owner/SaveError";
import { useSaveAction } from "@/components/owner/useSaveAction";
import BottomActionBar from "@/components/quote/BottomActionBar";

/**
 * 샵 정보 등록 3/4 디자인
 * - 다음 버튼: 포트폴리오 사진 1장 이상 (이미 이 단계를 끝냈으면 없어도 됨)
 * - 다음 = 안 올린 사진만 한 장씩 디자인 등록 (AI 분류로 장당 몇 초)
 *   한 장씩 반영해서 중간에 실패해도 올린 사진은 다시 안 보냄
 * - TODO: 순서 변경 · 삭제 API 나오면 연결 (지금은 화면 순서대로 등록만)
 */
export default function DesignStepScreen() {
  const router = useRouter();
  const { target, completedSteps, portfolio, setPortfolio } = useShopRegister();
  const { run, pending, error } = useSaveAction();

  const registerAll = async () => {
    let photos = portfolio;
    for (const photo of portfolio) {
      const registered = await registerDesign(target, photo);
      if (registered === photo) continue;
      photos = photos.map((p) => (p.id === photo.id ? registered : p));
      setPortfolio(photos);
    }
    router.push("/my/shop/register/designer");
  };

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
        <SaveError message={error} />
        <Button
          disabled={(portfolio.length === 0 && completedSteps < 3) || pending}
          onClick={() => run(registerAll)}
        >
          {pending ? "디자인 등록 중..." : "다음"}
        </Button>
      </BottomActionBar>
    </main>
  );
}
