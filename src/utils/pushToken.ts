/**
 * FCM 푸시 토큰 (브라우저 전용)
 * 1. 서비스 워커(/sw.js) 등록 → 앱이 꺼져 있어도 알림을 받을 곳
 * 2. Firebase에서 이 기기의 토큰 발급 (VAPID 키 필요)
 * 3. 토큰을 백엔드에 등록 → 백엔드가 이 토큰으로 알림을 보냄
 * - 알림 권한이 허용된 상태에서만 동작 (권한 요청은 화면에서 버튼으로)
 */

import { getApps, initializeApp } from "firebase/app";
import { deleteToken, getMessaging, getToken, isSupported } from "firebase/messaging";

import { registerFcmToken, unregisterFcmToken } from "@/apis/notification";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

/** 이 브라우저에서 푸시를 쓸 수 있는지 (아이폰은 홈 화면에 설치한 앱에서만 true) */
export async function canUsePush() {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return false;
  if (!firebaseConfig.apiKey || !process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY) return false;
  return isSupported().catch(() => false);
}

async function getMessagingInstance() {
  const app = getApps()[0] ?? initializeApp(firebaseConfig);
  return getMessaging(app);
}

/** 이 기기의 FCM 토큰 발급 (권한이 없거나 지원 안 하면 null) */
export async function getFcmToken() {
  if (Notification.permission !== "granted" || !(await canUsePush())) return null;

  const registration = await navigator.serviceWorker.register("/sw.js", {
    scope: "/",
    updateViaCache: "none",
  });
  await navigator.serviceWorker.ready;

  return getToken(await getMessagingInstance(), {
    vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
    serviceWorkerRegistration: registration,
  });
}

let pendingSync: Promise<string | null> | undefined;
let registeredToken: string | null = null;
let releasing = false;

/** 토큰 발급 + 백엔드 등록. 등록한 토큰을 돌려줌 (못 하면 null) */
export async function syncFcmToken(accessToken: string) {
  if (releasing) return null;
  if (pendingSync) return pendingSync;

  pendingSync = (async () => {
    const token = await getFcmToken();
    if (!token) return null;
    await registerFcmToken(accessToken, token);
    registeredToken = token;
    return token;
  })();

  try {
    return await pendingSync;
  } finally {
    pendingSync = undefined;
  }
}

/**
 * 로그아웃 직전에 호출 - 백엔드에서 이 기기 토큰 해제 + Firebase 토큰 삭제
 */
export async function releaseFcmToken(accessToken: string) {
  releasing = true;
  await pendingSync?.catch(() => null);
  const token = registeredToken ?? (await getFcmToken().catch(() => null));
  if (!token) return;
  await unregisterFcmToken(accessToken, token).catch(() => undefined);
  await getMessagingInstance()
    .then(deleteToken)
    .catch(() => undefined);
  registeredToken = null;
}

/** 로그아웃 실패 시 기존 계정의 푸시 등록 복구 */
export async function restoreFcmToken(accessToken: string) {
  releasing = false;
  await syncFcmToken(accessToken).catch(() => undefined);
}
