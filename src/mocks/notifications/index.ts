import type { NotificationItem } from "@/types/notification";

// TODO(mock): 서버에 데이터가 생기면 삭제
export const MOCK_NOTIFICATIONS: NotificationItem[] = [false, false, true].map((isRead, index) => ({
  notificationId: -11201 - index,
  type: "RESERVATION_CONFIRMED",
  title: "예약이 확정되었어요!",
  body: "예시 네일샵 10월 29일(수)",
  targetId: -11201 - index,
  isRead,
  createdAt: new Date(Date.now() - index * 60_000).toISOString(),
}));
