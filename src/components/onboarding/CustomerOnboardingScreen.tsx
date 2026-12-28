"use client";

import { useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { updatePushSetting } from "@/apis/notification";
import SignupBackBar from "@/components/auth/SignupBackBar";
import Button from "@/components/common/Button";
import ContentNotice from "@/components/common/ContentNotice";
import BellIcon from "@/components/icons/BellIcon";
import CompleteCheckIcon from "@/components/icons/CompleteCheckIcon";
import SelectionCircleIcon from "@/components/icons/SelectionCircleIcon";
import { useAuthSession } from "@/hooks/useAuthSession";
import { useDesignFilters } from "@/hooks/useDesignFilters";
import { useSavePreferredTags } from "@/hooks/useDesignRecommendations";
import { syncFcmToken } from "@/utils/pushToken";

import { PREFERENCE_DESIGN_COLUMNS } from "./preferenceDesigns";

const MAX_SELECTIONS = 4;
const TOAST_DURATION_MS = 2000;
const ACTION_CLASS = "h-[50px]! bg-[#ed5564]! text-white hover:bg-primary-600!";
const FOOTER_CLASS = "px-medium pb-[max(36px,env(safe-area-inset-bottom))]";
type Step = "preferences" | "notifications" | "complete";

export default function CustomerOnboardingScreen() {
  const session = useAuthSession();
  const queryClient = useQueryClient();
  const [notificationError, setNotificationError] = useState("");
  const filters = useDesignFilters();
  const save = useSavePreferredTags();
  const supported = new Set(
    filters.data?.hashtagGroups.flatMap((group) => group.items.map((item) => item.code)) ?? [],
  );
  const [step, setStep] = useState<Step>("preferences");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [toast, setToast] = useState<number | null>(null);
  const [requesting, setRequesting] = useState(false);
  const toastSequence = useRef(0);
  const timeout = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timeout.current), []);

  function toggleDesign(id: string) {
    if (save.isPending || (!selectedTags.includes(id) && !supported.has(id))) return;
    save.reset();
    if (selectedTags.includes(id)) {
      setSelectedTags(selectedTags.filter((selectedId) => selectedId !== id));
      return;
    }
    if (selectedTags.length < MAX_SELECTIONS) {
      setSelectedTags([...selectedTags, id]);
      return;
    }

    window.clearTimeout(timeout.current);
    setToast(++toastSequence.current);
    timeout.current = window.setTimeout(() => setToast(null), TOAST_DURATION_MS);
  }

  function continueToNotifications() {
    window.clearTimeout(timeout.current);
    setToast(null);
    setStep("notifications");
  }

  async function allowNotifications() {
    if (requesting) return;

    setRequesting(true);
    setNotificationError("");
    try {
      const accessToken = session.data?.accessToken;
      if (!accessToken) throw new Error("로그인 상태를 확인해주세요.");
      if (typeof Notification === "undefined") {
        throw new Error("이 기기에서 알림을 사용할 수 없어요. 아이폰은 홈 화면에 추가한 앱에서 설정해 주세요.");
      }
      const permission = Notification.permission === "default"
        ? await Notification.requestPermission()
        : Notification.permission;
      if (permission !== "granted") {
        throw new Error("브라우저 설정에서 알림을 허용해 주세요.");
      }
      if (!(await syncFcmToken(accessToken))) {
        throw new Error("이 기기에서 알림을 등록하지 못했어요. 다시 시도해 주세요.");
      }
      const result = await updatePushSetting(accessToken, true);
      queryClient.setQueryData(["push-setting", accessToken], result);
      setStep("complete");
    } catch (error) {
      setNotificationError(error instanceof Error ? error.message : "알림 설정을 저장하지 못했어요.");
    } finally {
      setRequesting(false);
    }
  }

  if (session.isPending) return <ContentNotice loading message="로그인 상태를 확인하고 있어요." />;
  if (session.isError)
    return (
      <ContentNotice
        error
        message="로그인 상태를 확인하지 못했어요."
        onRetry={() => void session.refetch()}
      />
    );
  if (!session.data?.user.onboardingComplete || session.data.user.accountType !== "CUSTOMER")
    return (
      <main className="px-medium flex flex-1 flex-col items-center justify-center gap-4">
        <p className="typo-body1-medium">고객 계정으로 로그인해 주세요.</p>
        <Link href="/login" className="underline">
          로그인하기
        </Link>
      </main>
    );

  const canSave =
    selectedTags.length > 0 &&
    filters.isSuccess &&
    selectedTags.every((code) => supported.has(code));

  if (step === "preferences") {
    return (
      <main className="bg-gray-0 relative flex h-[var(--app-height)] flex-col">
        <div className="relative shrink-0">
          <SignupBackBar href="/signup/customer" />
          <button
            type="button"
            className="typo-body2-medium absolute top-1/2 right-4 -translate-y-1/2 cursor-pointer text-gray-500"
            disabled={save.isPending}
            onClick={() => {
              setSelectedTags([]);
              continueToNotifications();
            }}
          >
            건너뛰기
          </button>
        </div>
        <div className="px-medium flex min-h-0 flex-1 flex-col gap-7 overflow-y-auto pb-[calc(66px+max(36px,env(safe-area-inset-bottom)))]">
          <div>
            <h1 className="typo-title1-semibold">
              어떤 네일 디자인을
              <br />
              선호하시나요?
            </h1>
            <div className="mt-1 flex items-center justify-between gap-2">
              <p className="typo-body1-medium text-gray-600">취향 기반 네일 추천에 사용돼요</p>
              <span className="typo-body2-medium text-primary-500" aria-live="polite">
                {selectedTags.length}/{MAX_SELECTIONS}
              </span>
            </div>
          </div>
          {filters.isPending && <ContentNotice loading message="취향 항목을 불러오는 중이에요." />}
          {filters.isError && (
            <ContentNotice
              error
              message="취향 항목을 불러오지 못했어요."
              onRetry={() => void filters.refetch()}
            />
          )}
          <div className="grid grid-cols-2 gap-3">
            {PREFERENCE_DESIGN_COLUMNS.map((column, columnIndex) => (
              <div key={columnIndex} className="flex min-w-0 flex-col gap-3">
                {column.map(({ code, label, image, height }) => {
                  const selected = selectedTags.includes(code);
                  const available = supported.has(code);

                  return (
                    <button
                      key={code}
                      type="button"
                      aria-label={label}
                      aria-pressed={selected}
                      disabled={
                        save.isPending ||
                        filters.isPending ||
                        filters.isError ||
                        (!available && !selected)
                      }
                      onClick={() => toggleDesign(code)}
                      className="rounded-medium2 relative w-full cursor-pointer overflow-hidden bg-gray-200 disabled:cursor-not-allowed disabled:opacity-60"
                      style={{ aspectRatio: `166 / ${height}` }}
                    >
                      {image ? (
                        <Image
                          src={image}
                          alt=""
                          fill
                          sizes="(max-width: 480px) calc((100vw - 44px) / 2), 218px"
                          className="object-cover"
                        />
                      ) : (
                        <span className="typo-body1-semibold absolute inset-0 flex items-center justify-center text-gray-600">
                          {label}
                        </span>
                      )}
                      {selected && (
                        <span className="absolute inset-0 bg-black/24" aria-hidden="true" />
                      )}
                      <SelectionCircleIcon
                        active={selected}
                        className={`absolute top-3 right-[9px] ${image ? "text-white" : selected ? "text-primary-500" : "text-gray-500"}`}
                      />
                      {!available && !filters.isPending && !filters.isError && (
                        <span className="typo-caption1-medium absolute inset-x-0 bottom-2 text-gray-600">
                          준비 중
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
        <footer className={`${FOOTER_CLASS} pointer-events-none absolute inset-x-0 bottom-0 z-10`}>
          <div role="status" className="mb-3 flex justify-center">
            {toast !== null && (
              <p
                key={toast}
                className="rounded-medium typo-body2-medium bg-gray-800 px-4 py-2.5 text-center text-white motion-safe:animate-[toast-fade-out_ease-out_forwards]"
                style={{ animationDuration: `${TOAST_DURATION_MS}ms` }}
              >
                디자인은 최대 4개까지 선택할 수 있어요.
              </p>
            )}
          </div>
          {save.isError && (
            <p role="alert" className="typo-body2-medium text-primary-500 mb-2 text-center">
              {save.error.message}
            </p>
          )}
          <Button
            className={`${canSave ? ACTION_CLASS : "h-[50px]!"} pointer-events-auto`}
            loading={save.isPending}
            disabled={!canSave}
            onClick={() => {
              if (!save.isPending)
                save.mutate(selectedTags, { onSuccess: continueToNotifications });
            }}
          >
            선택 완료
          </Button>
        </footer>
      </main>
    );
  }

  const complete = step === "complete";

  return (
    <main className="bg-gray-0 flex min-h-[var(--app-height)] flex-col">
      <SignupBackBar
        onBack={() => {
          if (!requesting) setStep(complete ? "notifications" : "preferences");
        }}
      />
      <section className="px-medium flex flex-1 flex-col items-center justify-center gap-5 pt-8 pb-16 text-center">
        {complete ? (
          <CompleteCheckIcon />
        ) : (
          <span className="grid size-[72px] place-items-center">
            <BellIcon size={60} className="text-[#ed5564] [&>path]:fill-current" />
          </span>
        )}
        <div className="flex flex-col gap-2">
          <h1 className="typo-title1-semibold">
            {complete ? "설정이" : "중요한 소식을"}
            <br />
            {complete ? "완료되었습니다!" : "알려드릴게요"}
          </h1>
          <p className="typo-body2-medium text-gray-600">
            {complete ? (
              "홈에서 취향에 맞는 네일을 탐색해보세요"
            ) : (
              <>
                견적 응답, 예약 신청, 최종 확정 등
                <br />
                네일로드의 주요 알림을 받아보세요
              </>
            )}
          </p>
        </div>
      </section>
      <footer className={`${FOOTER_CLASS} flex flex-col items-center gap-3`}>
        {complete ? (
          <Link
            href="/home"
            replace
            className={`rounded-medium2 typo-body1-semibold flex w-full items-center justify-center ${ACTION_CLASS}`}
          >
            홈으로 이동
          </Link>
        ) : (
          <>
            {notificationError && (
              <p role="alert" className="typo-body2-medium text-primary-500 text-center">
                {notificationError}
              </p>
            )}
            <Button
              className={ACTION_CLASS}
              loading={requesting}
              onClick={() => void allowNotifications()}
            >
              동의하고 알림받기
            </Button>
            <button
              type="button"
              className="typo-body1-medium cursor-pointer text-gray-600"
              disabled={requesting}
              onClick={() => setStep("complete")}
            >
              다음에
            </button>
          </>
        )}
      </footer>
    </main>
  );
}
