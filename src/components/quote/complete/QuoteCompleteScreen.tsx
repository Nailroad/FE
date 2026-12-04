"use client";

import { useEffect } from "react";

import Button from "@/components/common/Button";
import CompleteCheckIcon from "@/components/icons/CompleteCheckIcon";
import BottomActionBar from "@/components/quote/BottomActionBar";
import { useQuote } from "@/components/quote/QuoteProvider";
import QuoteTopBar from "@/components/quote/QuoteTopBar";

/**
 * 6. 견적 요청 완료
 * - 뒤로가기 없음 (요청 다시 보내기 방지), 홈 버튼만
 * - 들어오면 입력값 비움 → 다음 견적은 처음부터
 * - TODO: 견적내용 보기 이동 화면
 */
export default function QuoteCompleteScreen() {
  const { reset } = useQuote();

  useEffect(() => {
    reset();
  }, [reset]);

  return (
    <main className="bg-gray-0 flex flex-1 flex-col">
      <QuoteTopBar showBack={false} showHome />

      <div className="flex flex-col items-center pt-[150px] text-center">
        <CompleteCheckIcon />
        <h1 className="typo-title1-semibold mt-8 whitespace-pre-line text-black">
          {"견적 요청이\n완료되었습니다!"}
        </h1>
        <p className="typo-body2-medium mt-2 text-[#8d8d8d]">견적이 도착하면 알려드릴게요</p>
      </div>

      <BottomActionBar>
        <Button>견적내용 보기</Button>
      </BottomActionBar>
    </main>
  );
}
