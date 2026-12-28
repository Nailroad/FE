"use client";

import Button from "@/components/common/Button";
import ContentNotice from "@/components/common/ContentNotice";
import DesignInfoSection from "@/components/owner/design/DesignInfoSection";
import ShopEditHeader from "@/components/owner/edit/ShopEditHeader";
import { useShopEdit } from "@/components/owner/edit/ShopEditProvider";
import BottomActionBar from "@/components/quote/BottomActionBar";
import { useOwnerDesignManagement } from "@/hooks/useOwnerDesignManagement";

export default function DesignEditScreen() {
  const { shopId, showSavedToast } = useShopEdit();
  const designs = useOwnerDesignManagement(shopId);

  async function save() {
    try {
      await designs.save();
      showSavedToast();
    } catch {}
  }

  return (
    <main className="bg-gray-0 flex flex-1 flex-col">
      <ShopEditHeader tab="design" />
      <div className="p-medium gap-large flex flex-col">
        <p className="typo-body2-medium text-gray-600">
          드래그하여 고객 화면에 노출되는 순서를 변경할 수 있어요
        </p>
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
                선택한 사진은 유지됩니다. 잠시 후 저장 버튼으로 다시 시도해 주세요.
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
        <Button
          loading={designs.isPending}
          disabled={!designs.query.data || !designs.dirty || designs.photos.length === 0}
          onClick={save}
        >
          저장
        </Button>
      </BottomActionBar>
    </main>
  );
}
