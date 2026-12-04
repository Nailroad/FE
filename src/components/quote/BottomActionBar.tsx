import type { ReactNode } from "react";

type BottomActionBarProps = {
  /** 보통 <Button> 하나 */
  children: ReactNode;
};

/*
 * 화면 아래 고정 버튼 바
 * - 흰 배경을 화면 맨 아래까지 깔아서 스크롤한 내용이 버튼 주변에 비치지 않게
 * - 바 높이만큼 빈 공간(spacer)도 같이 만들어서 마지막 내용이 버튼에 가려지지 않게
 */
export default function BottomActionBar({ children }: BottomActionBarProps) {
  return (
    <>
      <div
        aria-hidden="true"
        className="h-[calc(12px+52px+max(34px,env(safe-area-inset-bottom))+24px)] shrink-0"
      />
      <div className="px-medium bg-gray-0 fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-[480px] pt-3 pb-[max(34px,env(safe-area-inset-bottom))]">
        {children}
      </div>
    </>
  );
}
