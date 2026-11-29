"use client";

import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";

import Button from "@/components/common/Button";

import MyBackBar from "./MyBackBar";

const STORAGE_KEY = "nailroad:push-preference";
const SAVE_TOAST_DURATION_MS = 2000;
type PermissionStatus = NotificationPermission | "unsupported";

function readPermission(): PermissionStatus {
  return typeof Notification === "undefined" ? "unsupported" : Notification.permission;
}

function readPreference() {
  try {
    return localStorage.getItem(STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener("focus", onChange);
  window.addEventListener("storage", onChange);
  document.addEventListener("visibilitychange", onChange);
  return () => {
    window.removeEventListener("focus", onChange);
    window.removeEventListener("storage", onChange);
    document.removeEventListener("visibilitychange", onChange);
  };
}

export default function NotificationSettingsScreen() {
  const savedPreference = useSyncExternalStore(subscribe, readPreference, () => false);
  const permission = useSyncExternalStore(
    subscribe,
    readPermission,
    (): PermissionStatus => "default",
  );
  const [draft, setDraft] = useState<boolean | null>(null);
  const [toast, setToast] = useState<{ message: string; id: number } | null>(null);
  const timeout = useRef<number | undefined>(undefined);
  const enabled = draft ?? savedPreference;
  const isAllowed = permission === "granted";
  const permissionLabel = isAllowed
    ? "허용됨"
    : permission === "unsupported"
      ? "지원 안 함"
      : "미허용";

  useLayoutEffect(() => {
    return () => {
      // Next.js가 화면을 숨겨 보관할 때도 저장 전 변경값을 버립니다.
      window.clearTimeout(timeout.current);
      setDraft(null);
      setToast(null);
    };
  }, []);

  function save() {
    let message = "저장되었습니다.";
    try {
      localStorage.setItem(STORAGE_KEY, String(enabled));
      setDraft(null);
    } catch {
      message = "설정을 저장하지 못했어요.";
    }
    window.clearTimeout(timeout.current);
    setToast((previous) => ({ message, id: (previous?.id ?? 0) + 1 }));
    timeout.current = window.setTimeout(() => setToast(null), SAVE_TOAST_DURATION_MS);
  }

  return (
    <main className="bg-gray-0 flex min-h-dvh flex-col pt-[env(safe-area-inset-top)]">
      <MyBackBar title="알림 설정" href="/settings" />
      <div className="px-medium flex flex-col gap-3 pt-4">
        <div className="flex min-h-9 items-center justify-between">
          <span className="typo-body2-medium">푸시 알림</span>
          <button
            type="button"
            role="switch"
            aria-label="푸시 알림"
            aria-checked={enabled}
            onClick={() => setDraft(!enabled)}
            className={`relative h-6 w-10 cursor-pointer rounded-full transition-colors ${enabled ? "bg-[#ed5564]" : "bg-gray-500"}`}
          >
            <span
              className={`bg-gray-0 absolute top-[3px] left-[3px] size-[18px] rounded-full transition-transform ${enabled ? "translate-x-4" : ""}`}
            />
          </button>
        </div>
        <div className="flex min-h-9 items-center justify-between">
          <span className="typo-body2-medium">브라우저 알림 권한</span>
          <span
            className={`typo-caption1-medium rounded-full px-2 py-1 ${isAllowed ? "bg-[#fff3f5] text-[#ed5564]" : "bg-gray-100 text-gray-600"}`}
          >
            {permissionLabel}
          </span>
        </div>
      </div>
      <div className="px-medium mt-auto pt-8 pb-[max(34px,env(safe-area-inset-bottom))]">
        <div role="status" className="mb-2 flex justify-center">
          {toast && (
            <p
              key={toast.id}
              className="rounded-medium typo-body2-medium text-gray-0 bg-gray-800 px-4 py-2.5 motion-safe:animate-[toast-fade-out_ease-out_forwards]"
              style={{ animationDuration: `${SAVE_TOAST_DURATION_MS}ms` }}
            >
              {toast.message}
            </p>
          )}
        </div>
        <Button className="h-[50px]! cursor-pointer bg-[#ed5564]!" onClick={save}>
          저장
        </Button>
      </div>
    </main>
  );
}
