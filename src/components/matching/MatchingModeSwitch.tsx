"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";

import switchHorizontal from "@/assets/icons/switch-horizontal.svg";
import { type MatchingMode, saveMatchingMode } from "@/utils/matchingMode";

export default function MatchingModeSwitch({
  mode,
  userId,
  tab,
}: {
  mode: MatchingMode;
  userId: number;
  tab: "quote" | "reservation";
}) {
  const router = useRouter();
  const nextMode = mode === "owner" ? "customer" : "owner";

  function switchMode() {
    saveMatchingMode(userId, nextMode);
    router.replace(`${nextMode === "owner" ? "/owner/matching" : "/matching"}?tab=${tab}`);
  }

  return (
    <button
      type="button"
      aria-label={nextMode === "owner" ? "사장님 모드로 전환" : "고객 모드로 전환"}
      onClick={switchMode}
      className="typo-body2-medium text-primary-500 flex items-center gap-1"
    >
      {mode === "owner" ? "관리자 모드" : "고객 모드"}
      <span className="flex size-4 items-center justify-center">
        <Image src={switchHorizontal} alt="" width={11.6667} height={13} />
      </span>
    </button>
  );
}
