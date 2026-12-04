"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import TopBar from "@/components/common/TopBar";
import HomeIcon from "@/components/icons/HomeIcon";
import NavArrowBackIcon from "@/components/icons/NavArrowBackIcon";

type QuoteTopBarProps = {
  /** 왼쪽 뒤로가기 버튼 */
  showBack?: boolean;
  /** 오른쪽 홈 버튼 */
  showHome?: boolean;
};

/** 견적 단계 공통 상단 바: 왼쪽 뒤로가기 버튼 */
export default function QuoteTopBar({ showBack = true, showHome = false }: QuoteTopBarProps) {
  const router = useRouter();

  return (
    <TopBar
      left={
        showBack && (
          <button
            type="button"
            aria-label="이전 페이지"
            onClick={() => router.back()}
            className="cursor-pointer text-gray-900"
          >
            <NavArrowBackIcon />
          </button>
        )
      }
      right={
        showHome && (
          <Link href="/home" aria-label="홈으로" className="text-gray-900">
            <HomeIcon />
          </Link>
        )
      }
    />
  );
}
