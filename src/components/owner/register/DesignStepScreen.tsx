"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import Button from "@/components/common/Button";
import ContentNotice from "@/components/common/ContentNotice";
import DesignInfoSection from "@/components/owner/design/DesignInfoSection";
import ShopRegisterHeader from "@/components/owner/register/ShopRegisterHeader";
import { useShopRegister } from "@/components/owner/register/ShopRegisterProvider";
import BottomActionBar from "@/components/quote/BottomActionBar";
import { useOwnerDesignManagement } from "@/hooks/useOwnerDesignManagement";

export default function DesignStepScreen() {
  const router = useRouter();
  const { shopId } = useShopRegister();
  const designs = useOwnerDesignManagement(shopId);
  const [notice, setNotice] = useState("");

  async function next() {
    setNotice("");
    try {
      const completedSteps = await designs.save();
      if (completedSteps < 3) {
        setNotice("디자인 저장은 완료됐지만 등록 단계를 확인하지 못했어요. 다시 시도해 주세요.");
        return;
      }
      router.push("/my/shop/register/designer");
    } catch {}
  }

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
        {designs.query.isPending ? (
          <ContentNotice loading message="디자인을 불러오고 있어요." />
        ) : designs.query.isError && !designs.query.data ? (
          <ContentNotice
            error
            message="디자인을 불러오지 못했어요."
            onRetry={() => void designs.query.refetch()}
          />
        ) : (
          <DesignInfoSection
            value={designs.photos}
            onChange={designs.setPhotos}
            readOnly={designs.isPending}
          />
        )}
      </div>
      <BottomActionBar>
        {designs.error && (
          <div role="alert" className="typo-body2-medium text-red-500">
            <p>{designs.error.message}</p>
            {designs.photos.some((photo) => photo.file) && (
              <p className="mt-1 text-gray-600">
                선택한 사진은 유지됩니다. 잠시 후 다음 버튼으로 다시 시도해 주세요.
              </p>
            )}
            <button
              type="button"
              className="mt-2 cursor-pointer underline"
              onClick={() => void designs.reload()}
            >
              최신 목록 불러오기 (입력값 초기화)
            </button>
          </div>
        )}
        {notice && (
          <p role="status" className="typo-body2-medium text-gray-600">
            {notice}
          </p>
        )}
        <Button
          loading={designs.isPending}
          disabled={!designs.query.data || designs.photos.length === 0}
          onClick={next}
        >
          다음
        </Button>
      </BottomActionBar>
    </main>
  );
}
