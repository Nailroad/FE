export type NotificationType =
  | "ESTIMATE_REQUESTED"
  | "ESTIMATE_PROPOSED"
  | "ESTIMATE_DECLINED"
  | "RESERVATION_REQUESTED"
  | "RESERVATION_DEPOSIT_PENDING"
  | "RESERVATION_DEPOSIT_CONFIRMED"
  | "RESERVATION_CONFIRMED"
  | "RESERVATION_REJECTED"
  | "RESERVATION_CANCELLED"
  | "RESERVATION_REMINDER"
  | "REFUND_COMPLETED"
  | "SHOP_APPROVED"
  | "SHOP_REJECTED";

export type NotificationItem = {
  notificationId: number;
  type: NotificationType;
  title: string;
  body: string;
  targetId: number;
  isRead: boolean;
  createdAt: string;
};

export type NotificationPage = {
  items: NotificationItem[];
  size: number;
  hasNext: boolean;
  nextCursor: number | null;
};

export type UnreadNotificationResponse = { hasUnread: boolean };
