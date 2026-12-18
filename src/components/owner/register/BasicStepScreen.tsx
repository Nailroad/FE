/*
 * 사장님 페이지 - 기본 정보 등록 (1/4)
 * 화면 전체 - 상단 + 기본 정보 섹션들 + 하단 다음 버튼 (/my/shop/register/basic)
 */
"use client";

import { useRouter } from "next/navigation";

import Button from "@/components/common/Button";
import BasicInfoSection from "@/components/owner/basic/BasicInfoSection";
import ShopRegisterHeader from "@/components/owner/register/ShopRegisterHeader";
import { useShopRegister } from "@/components/owner/register/ShopRegisterProvider";
import BottomActionBar from "@/components/quote/BottomActionBar";

/**
 * 샵 정보 등록 1/4 기본 정보 (피그마 샵 정보 등록)
 * - 운영자 승인 후 마이페이지 "샵 정보 등록하기"로 진입
 * - 다음 버튼: 사진 1장 이상 + 영업정보 + 매장 연락처 + 매장 소개 (이벤트 · 편의시설은 선택)
 * - TODO: 영업시간 조건 추가, 단계별 저장 API (Swagger 나오면)
 */
export default function BasicStepScreen() {
  const router = useRouter();
  const { basic, setBasic } = useShopRegister();

  const canNext =
    basic.photos.length > 0 &&
    basic.isOpen !== undefined &&
    basic.storePhone.length >= 9 &&
    !!basic.intro.trim();

  return (
    <main className="bg-gray-0 flex flex-1 flex-col">
      <ShopRegisterHeader step={1} total={4} />

      <div className="p-medium gap-large flex flex-col">
        <h1 className="typo-heading1-semibold text-gray-900">기본 정보</h1>
        <BasicInfoSection value={basic} onChange={setBasic} />
      </div>

      <BottomActionBar>
        <Button disabled={!canNext} onClick={() => router.push("/my/shop/register/price")}>
          다음
        </Button>
      </BottomActionBar>
    </main>
  );
}
