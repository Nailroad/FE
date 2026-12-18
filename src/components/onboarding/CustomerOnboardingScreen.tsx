"use client";

import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import SignupBackBar from "@/components/auth/SignupBackBar";
import Button from "@/components/common/Button";
import BellIcon from "@/components/icons/BellIcon";
import CompleteCheckIcon from "@/components/icons/CompleteCheckIcon";
import SelectionCircleIcon from "@/components/icons/SelectionCircleIcon";

type PreferenceDesign = {
  id: number;
  image: StaticImageData | string;
  height: number;
};

type CustomerOnboardingScreenProps = {
  designColumns: PreferenceDesign[][];
};

const MAX_SELECTIONS = 4;
const TOAST_DURATION_MS = 2000;
const ACTION_CLASS = "h-[50px]! bg-[#ed5564]! text-white hover:bg-primary-600!";
const FOOTER_CLASS = "px-medium pb-[max(36px,env(safe-area-inset-bottom))]";
type Step = "preferences" | "notifications" | "complete";

export default function CustomerOnboardingScreen({ designColumns }: CustomerOnboardingScreenProps) {
  const [step, setStep] = useState<Step>("preferences");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [toast, setToast] = useState<number | null>(null);
  const [requesting, setRequesting] = useState(false);
  const toastSequence = useRef(0);
  const timeout = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timeout.current), []);

  function toggleDesign(id: number) {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((selectedId) => selectedId !== id));
      return;
    }
    if (selectedIds.length < MAX_SELECTIONS) {
      setSelectedIds([...selectedIds, id]);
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
    try {
      if (typeof Notification !== "undefined") {
        const permission =
          Notification.permission === "default" && typeof Notification.requestPermission === "function"
            ? await Notification.requestPermission()
            : Notification.permission;

        if (permission === "granted") {
          localStorage.setItem("nailroad:push-preference", "true");
        }
      }
    } catch {
      // 브라우저 권한 요청이나 저장에 실패해도 온보딩을 계속할 수 있습니다.
    } finally {
      setRequesting(false);
      setStep("complete");
    }
  }

  if (step === "preferences") {
    return (
      <main className="bg-gray-0 relative flex h-dvh flex-col pt-[env(safe-area-inset-top)]">
        <div className="relative shrink-0">
          <SignupBackBar href="/signup/customer" />
          <button
            type="button"
            className="typo-body2-medium absolute top-1/2 right-4 -translate-y-1/2 cursor-pointer text-gray-500"
            onClick={() => {
              setSelectedIds([]);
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
                {selectedIds.length}/{MAX_SELECTIONS}
              </span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {designColumns.map((column, columnIndex) => (
              <div key={columnIndex} className="flex min-w-0 flex-col gap-3">
                {column.map(({ id, image, height }) => {
                  const selected = selectedIds.includes(id);

                  return (
                    <button
                      key={id}
                      type="button"
                      aria-label={`디자인 ${id}`}
                      aria-pressed={selected}
                      onClick={() => toggleDesign(id)}
                      className="rounded-medium2 relative w-full cursor-pointer overflow-hidden"
                      style={{ aspectRatio: `166 / ${height}` }}
                    >
                      <Image
                        src={image}
                        alt=""
                        fill
                        sizes="(max-width: 480px) calc((100vw - 44px) / 2), 218px"
                        className="object-cover"
                      />
                      {selected && <span className="absolute inset-0 bg-black/24" aria-hidden="true" />}
                      <SelectionCircleIcon
                        active={selected}
                        className="absolute top-3 right-[9px] text-white"
                      />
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
          <Button className={`${ACTION_CLASS} pointer-events-auto`} onClick={continueToNotifications}>
            선택 완료
          </Button>
        </footer>
      </main>
    );
  }

  const complete = step === "complete";

  return (
    <main className="bg-gray-0 flex min-h-dvh flex-col pt-[env(safe-area-inset-top)]">
      <SignupBackBar onBack={() => {
        if (!requesting) setStep(complete ? "notifications" : "preferences");
      }} />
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
            {complete ? "홈에서 취향에 맞는 네일을 탐색해보세요" : (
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
          <Link href="/home" replace className={`rounded-medium2 typo-body1-semibold flex w-full items-center justify-center ${ACTION_CLASS}`}>
            홈으로 이동
          </Link>
        ) : (
          <>
            <Button className={ACTION_CLASS} loading={requesting} onClick={() => void allowNotifications()}>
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
