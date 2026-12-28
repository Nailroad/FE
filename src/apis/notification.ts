/**
 * 알림 API (모두 로그인 토큰 필요)
 * - FCM 토큰: 이 기기로 푸시를 받기 위해 등록 / 로그아웃 직전 해제
 * - 푸시 설정: 푸시 받기 켜기 / 끄기
 */

import type { NotificationPage, UnreadNotificationResponse } from "@/types/notification";

import { apiGet, apiRequest } from "./client";

export type PushSetting = { pushEnabled: boolean };

/** 이 기기의 FCM 토큰 등록 (이미 있으면 로그인한 사용자에게 연결) */
export function registerFcmToken(accessToken: string, token: string) {
  return apiRequest<void>("/api/v1/notifications/fcm-token", {
    method: "PUT",
    accessToken,
    body: { token },
  });
}

/** 이 기기의 FCM 토큰 해제 (로그아웃 직전에 호출) */
export function unregisterFcmToken(accessToken: string, token: string) {
  return apiRequest<void>("/api/v1/notifications/fcm-token", {
    method: "DELETE",
    accessToken,
    body: { token },
  });
}

/** 푸시 설정 조회 */
export function getPushSetting(accessToken: string) {
  return apiRequest<PushSetting>("/api/v1/notifications/push-setting", { accessToken });
}

/** 푸시 설정 변경 */
export function updatePushSetting(accessToken: string, pushEnabled: boolean) {
  return apiRequest<PushSetting>("/api/v1/notifications/push-setting", {
    method: "PATCH",
    accessToken,
    body: { pushEnabled },
  });
}

/** 알림 목록 조회 (최신순) */
export function getNotifications(accessToken: string, cursor?: number, size = 20) {
  return apiGet<NotificationPage>("/api/v1/notifications", { cursor, size }, accessToken);
}

/** 읽지 않은 알림 존재 여부 */
export function getUnreadNotifications(accessToken: string) {
  return apiGet<UnreadNotificationResponse>("/api/v1/notifications/unread", undefined, accessToken);
}

/** 알림 읽음 처리 */
export function readNotifications(accessToken: string, notificationIds: number[]) {
  return apiRequest<void>("/api/v1/notifications/read", {
    method: "PATCH",
    accessToken,
    body: { notificationIds },
  });
}

/** 확인한 알림 삭제 */
export function deleteNotification(accessToken: string, notificationId: number) {
  return apiRequest<void>(`/api/v1/notifications/${notificationId}`, {
    method: "DELETE",
    accessToken,
  });
}
