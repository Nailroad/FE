"use client";

import Link from "next/link";
import { useRef, useState } from "react";

import Button from "@/components/common/Button";
import ContentNotice from "@/components/common/ContentNotice";
import TopBar from "@/components/common/TopBar";
import CloseIcon from "@/components/icons/CloseIcon";
import NavArrowBackIcon from "@/components/icons/NavArrowBackIcon";
import MyDialog from "@/components/my/MyDialog";
import SettingsNavigationLink from "@/components/my/SettingsNavigationLink";
import { useAccountActions } from "@/hooks/useAccountActions";
import { useAuthSession } from "@/hooks/useAuthSession";

const confirmations = {
  logout: {
    title: "로그아웃",
    description: "로그아웃 하시겠습니까?",
    action: "로그아웃",
  },
  deleteAccount: {
    title: "정말 탈퇴하시겠어요?",
    description: "탈퇴 버튼 선택 시 계정은 삭제되며\n복구가 불가능합니다.",
    action: "탈퇴하기",
  },
} as const;

const row =
  "typo-body2-medium flex min-h-12 w-full items-center justify-between rounded-small px-1.5 text-left hover:bg-gray-50";

export default function SettingsPage() {
  const [confirmation, setConfirmation] = useState<keyof typeof confirmations | null>(null);
  const session = useAuthSession();
  const action = useAccountActions();
  const inFlight = useRef(false);
  const dialog = confirmation ? confirmations[confirmation] : null;

  function openConfirmation(next: keyof typeof confirmations) {
    if (inFlight.current) return;
    action.reset();
    setConfirmation(next);
  }

  function closeConfirmation() {
    if (!inFlight.current) setConfirmation(null);
  }

  async function handleConfirm() {
    if (!confirmation || inFlight.current) return;
    inFlight.current = true;
    try {
      await action.mutateAsync(confirmation);
      window.location.replace("/home");
    } catch {
      inFlight.current = false;
    }
  }

  return (
    <main className="bg-gray-0 flex flex-1 flex-col pt-[env(safe-area-inset-top)]">
      <TopBar
        title="설정"
        left={
          <SettingsNavigationLink
            destination="origin"
            aria-label="이전 화면"
            className="flex size-6 cursor-pointer items-center justify-center"
          >
            <NavArrowBackIcon />
          </SettingsNavigationLink>
        }
      />
      <div className="px-medium mt-2">
        <SettingsNavigationLink destination="/settings/notifications" className={row}>
          알림 설정
          <NavArrowBackIcon className="rotate-180" />
        </SettingsNavigationLink>
        {session.isError ? (
          <ContentNotice
            error
            message="로그인 상태를 확인하지 못했어요."
            onRetry={() => void session.refetch()}
          />
        ) : session.isPending ? (
          <ContentNotice message="로그인 상태를 확인하고 있어요." />
        ) : session.data ? (
          <>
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
          </>
        ) : (
          <Link href="/login" className={row}>
            로그인하기 <NavArrowBackIcon className="rotate-180" />
          </Link>
        )}
      </div>
      {dialog && (
        <MyDialog label={dialog.title} onDismiss={closeConfirmation}>
          <div className="relative p-5 pt-11 text-center">
            <button
              type="button"
              aria-label="닫기"
              className="absolute top-4 right-4 flex size-6 cursor-pointer items-center justify-center text-gray-600"
              onClick={closeConfirmation}
              disabled={action.isPending}
            >
              <CloseIcon />
            </button>
            <h2 className="typo-heading2-semibold">{dialog.title}</h2>
            <p className="typo-body2-medium mt-1 whitespace-pre-line text-gray-600">
              {dialog.description}
            </p>
            {action.error && (
              <p role="alert" className="typo-caption1-medium text-primary-500 mt-3">
                {action.error.message}
              </p>
            )}
            <div className="gap-medium2 mt-8 flex">
              <button
                type="button"
                className="rounded-medium2 typo-body2-semibold h-12 flex-1 cursor-pointer border border-gray-300"
                onClick={closeConfirmation}
                disabled={action.isPending}
              >
                취소
              </button>
              <Button
                className="h-12! flex-1 cursor-pointer bg-[#ed5564]!"
                loading={action.isPending}
                disabled={action.isSuccess}
                onClick={handleConfirm}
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
