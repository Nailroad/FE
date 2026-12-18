/*
 * 사장님 페이지 - 샵 정보 등록 / 수정 (공용)
 * "+ ○○ 추가" 버튼 - 이벤트 추가, 시술 메뉴 추가 등
 */
import type { ReactNode } from "react";

import PlusIcon from "@/components/icons/PlusIcon";

type AddButtonProps = {
  onClick: () => void;
  children: ReactNode;
};

export default function AddButton({ onClick, children }: AddButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-medium2 gap-medium typo-body1-semibold flex w-full cursor-pointer items-center justify-center border border-gray-300 bg-white py-3.5 text-gray-900"
    >
      <PlusIcon size={20} />
      {children}
    </button>
  );
}
