"use client";

import Button from "@/components/common/Button";
import ContentNotice from "@/components/common/ContentNotice";
import ShopEditHeader from "@/components/owner/edit/ShopEditHeader";
import BottomActionBar from "@/components/quote/BottomActionBar";

export default function DesignEditScreen() {
  return (
    <main className="bg-gray-0 flex flex-1 flex-col">
      <ShopEditHeader tab="design" />
      <ContentNotice message="디자인 조회 및 수정 기능을 준비 중이에요." />
      <BottomActionBar>
        <Button disabled>저장</Button>
      </BottomActionBar>
    </main>
  );
}
