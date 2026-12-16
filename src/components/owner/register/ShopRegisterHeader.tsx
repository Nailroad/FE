/*
 * 사장님 페이지 - 샵 정보 등록 (1/4 ~ 4/4 공용)
 * 상단 뒤로가기 + n/4 + 진행 바
 */
"use client";

import { useRouter } from "next/navigation";

import TopBar from "@/components/common/TopBar";
import NavArrowBackIcon from "@/components/icons/NavArrowBackIcon";

type ShopRegisterHeaderProps = {
  /** 지금 단계 (1부터) */
  step: number;
  total: number;
};

/** 샵 정보 등록 상단: 뒤로가기 + n/4 + 진행 바 */
export default function ShopRegisterHeader({ step, total }: ShopRegisterHeaderProps) {
  const router = useRouter();

  return (
    <>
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
        right={
          // TODO: n/4 글자 규격
          <span className="typo-body2-medium whitespace-nowrap text-gray-500">
            {step}/{total}
          </span>
        }
      />
      <div
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={step}
        aria-label="샵 정보 등록 진행"
        className="px-medium flex h-1 items-center gap-[2px]"
      >
        {Array.from({ length: total }, (_, i) => (
          <span
            key={i}
            className={`h-1 flex-1 rounded-full ${i < step ? "bg-[#ed5564]" : "bg-gray-200"}`}
          />
        ))}
      </div>
    </>
  );
}
