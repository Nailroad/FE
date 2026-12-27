/*
 * 앱을 열 때 FCM 토큰을 다시 등록 (토큰은 가끔 바뀌어서)
 * - 알림 권한이 이미 허용된 기기 + 로그인 상태에서만. 화면에는 아무것도 안 그림
 */
"use client";

import { useEffect, useState } from "react";

import { useAuthSession } from "@/hooks/useAuthSession";
import { syncFcmToken } from "@/utils/pushToken";

export default function PushTokenSync() {
  // 권한이 허용된 기기에서만 로그인 확인 (안 그러면 모든 화면에서 불필요한 요청)
  const [granted] = useState(
    () => typeof Notification !== "undefined" && Notification.permission === "granted",
  );
  const { data: session } = useAuthSession(granted);
  const accessToken = session?.accessToken;

  useEffect(() => {
    if (!accessToken) return;
    syncFcmToken(accessToken).catch(() => undefined);
  }, [accessToken]);

  return null;
}
