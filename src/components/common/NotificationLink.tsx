"use client";

import Link from "next/link";

import BellIcon from "@/components/icons/BellIcon";
import { useUnreadNotifications } from "@/hooks/useNotifications";

export default function NotificationLink({
  href = "/notifications",
  className,
}: {
  href?: string;
  className?: string;
}) {
  const query = useUnreadNotifications();
  const unread = !query.isError && query.data?.hasUnread === true;
  return (
    <Link
      href={href}
      className={className}
      aria-label={unread ? "알림, 읽지 않은 알림 있음" : "알림"}
    >
      <BellIcon unread={unread} />
    </Link>
  );
}
