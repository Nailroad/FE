/*
 * 사장님 페이지 - 기본 정보 등록 (1/4)
 * 영업시간 섹션 - 선택칸 (누르면 영업시간 시트 8444, 흐름 보류 중)
 */

import ClockIcon from "@/components/icons/ClockIcon";
import NavArrowDownIcon from "@/components/icons/NavArrowDownIcon";

type BusinessHoursFieldProps = {
  /** 칸에 보일 문구 (요일별 설정됨 / 모든 요일 같으면 그 시간) */
  label: string;
  onClick: () => void;
};

/** 영업시간 선택칸. 누르면 요일별 영업시간 시트(8444) */
export default function BusinessHoursField({ label, onClick }: BusinessHoursFieldProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-haspopup="dialog"
      className="rounded-medium p-small2 flex w-full cursor-pointer items-center justify-between gap-2.5 border border-gray-300 bg-white"
    >
      <span className="gap-medium flex min-w-0 items-center">
        <ClockIcon className="shrink-0 text-gray-500" />
        <span className="typo-body2-medium truncate text-gray-600">{label}</span>
      </span>
      <NavArrowDownIcon className="shrink-0 text-gray-900" />
    </button>
  );
}
