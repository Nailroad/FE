"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import Button from "@/components/common/Button";
import TopBar from "@/components/common/TopBar";
import CloseIcon from "@/components/icons/CloseIcon";
import NavArrowBackIcon from "@/components/icons/NavArrowBackIcon";
import MyDialog from "@/components/my/MyDialog";

const confirmations = {
  logout: {
    title: "로그아웃",
    description: "로그아웃 하시겠습니까?",
    action: "로그아웃",
    notice: "로그아웃 기능은 연동 준비 중이에요.",
  },
  deleteAccount: {
    title: "정말 탈퇴하시겠어요?",
    description: "탈퇴 버튼 선택 시 계정은 삭제되며\n복구가 불가능합니다.",
    action: "탈퇴하기",
    notice: "회원 탈퇴 기능은 연동 준비 중이에요.",
  },
} as const;

const row =
  "typo-body2-medium flex min-h-12 w-full items-center justify-between rounded-small px-1.5 text-left hover:bg-gray-50";

export default function SettingsPage() {
  const router = useRouter();
  const [confirmation, setConfirmation] = useState<keyof typeof confirmations | null>(null);
  const [notice, setNotice] = useState("");
  const dialog = confirmation ? confirmations[confirmation] : null;

  function handleBack() {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.replace("/home");
    }
  }

  function openConfirmation(next: keyof typeof confirmations) {
    setNotice("");
    setConfirmation(next);
  }

  return (
    <main className="bg-gray-0 flex flex-1 flex-col pt-[env(safe-area-inset-top)]">
      <TopBar
        title="설정"
        left={
          <button
            type="button"
            aria-label="이전 화면"
            className="flex size-6 cursor-pointer items-center justify-center"
            onClick={handleBack}
          >
            <NavArrowBackIcon />
          </button>
        }
      />
      <div className="px-medium mt-2">
        <Link href="/settings/notifications" className={row}>
          알림 설정
          <NavArrowBackIcon className="rotate-180" />
        </Link>
        <button
          type="button"
          className={`${row} cursor-pointer`}
          onClick={() => openConfirmation("logout")}
        >
          로그아웃
        </button>
        <button
          type="button"
          className={`${row} cursor-pointer`}
          onClick={() => openConfirmation("deleteAccount")}
        >
          회원 탈퇴
        </button>
        <p role="status" className="typo-caption1-medium mt-2 text-center text-gray-600">
          {notice}
        </p>
      </div>
      {dialog && (
        <MyDialog label={dialog.title} onDismiss={() => setConfirmation(null)}>
          <div className="relative p-5 pt-11 text-center">
            <button
              type="button"
              aria-label="닫기"
              className="absolute top-4 right-4 flex size-6 cursor-pointer items-center justify-center text-gray-600"
              onClick={() => setConfirmation(null)}
            >
              <CloseIcon />
            </button>
            <h2 className="typo-heading2-semibold">{dialog.title}</h2>
            <p className="typo-body2-medium mt-1 whitespace-pre-line text-gray-600">
              {dialog.description}
            </p>
            <div className="gap-medium2 mt-8 flex">
              <button
                type="button"
                className="rounded-medium2 typo-body2-semibold h-12 flex-1 cursor-pointer border border-gray-300"
                onClick={() => setConfirmation(null)}
              >
                취소
              </button>
              <Button
                className="h-12! flex-1 cursor-pointer bg-[#ed5564]!"
                onClick={() => {
                  setNotice(dialog.notice);
                  setConfirmation(null);
                }}
              >
                {dialog.action}
              </Button>
            </div>
          </div>
        </MyDialog>
      )}
    </main>
  );
}
