"use client";

import { useRouter } from "next/navigation";

import TopBar from "@/components/common/TopBar";
import NavArrowBackIcon from "@/components/icons/NavArrowBackIcon";

/** 견적 단계 공통 상단 바: 왼쪽 뒤로가기 버튼 */
export default function QuoteTopBar() {
  const router = useRouter();

  return (
    <TopBar
      left={
        <button
          type="button"
          aria-label="이전 페이지"
          onClick={() => router.back()}
          className="cursor-pointer text-gray-900"
        >
          <NavArrowBackIcon />
        </button>
      }
    />
  );
}
