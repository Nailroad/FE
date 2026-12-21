/*
 * 사장님 페이지 - 샵 정보 수정 > 디자인 탭
 * 화면 전체 - 상단 탭 + 포트폴리오 섹션 + 하단 저장 버튼 (/my/shop/edit/design)
 */
"use client";

import Button from "@/components/common/Button";
import DesignInfoSection from "@/components/owner/design/DesignInfoSection";
import ShopEditHeader from "@/components/owner/edit/ShopEditHeader";
import { useShopEdit } from "@/components/owner/edit/ShopEditProvider";
import { useEditDraft } from "@/components/owner/edit/useEditDraft";
import BottomActionBar from "@/components/quote/BottomActionBar";

/**
 * - 저장을 눌러야 반영 (저장 없이 나가면 버림)
 * - TODO: 포트폴리오 저장 API (Swagger에 아직 없음)
 */
export default function DesignEditScreen() {
  const { portfolio, setPortfolio } = useShopEdit();
  const { draft, setDraft, dirty, save } = useEditDraft(portfolio, setPortfolio);

  return (
    <main className="bg-gray-0 flex flex-1 flex-col">
      <ShopEditHeader tab="design" />

      <div className="p-medium gap-large flex flex-col">
        <p className="typo-body2-medium text-gray-600">
          드래그하여 고객 화면에 노출되는 순서를 변경할 수 있어요
        </p>
        <DesignInfoSection value={draft} onChange={setDraft} />
      </div>

      <BottomActionBar>
        <Button disabled={!dirty || draft.length === 0} onClick={save}>
          저장
        </Button>
      </BottomActionBar>
    </main>
  );
}
