"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import ContentNotice from "@/components/common/ContentNotice";
import TopBar from "@/components/common/TopBar";
import CheckCircleIcon from "@/components/icons/CheckCircleIcon";
import NavArrowBackIcon from "@/components/icons/NavArrowBackIcon";
import { reservationTimestamp } from "@/components/matching/reservationPresentation";
import { useNotifications, useReadNotification } from "@/hooks/useNotifications";

function receivedAtLabel(value: string, now = Date.now()) {
  const receivedAt = reservationTimestamp(value);
  if (!Number.isFinite(receivedAt)) return "";
  const minutes = Math.max(0, Math.floor((now - receivedAt) / 60_000));
  if (minutes < 1) return "방금 전";
  if (minutes < 60) return `${minutes}분 전`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)}시간 전`;
  return `${Math.floor(minutes / 1440)}일 전`;
}

export default function NotificationsScreen() {
  const router = useRouter();
  const { session, query } = useNotifications();
  const read = useReadNotification();
  const notifications = query.data?.pages.flatMap((page) => page.items) ?? [];

  function handleBack() {
    if (window.history.length > 1) router.back();
    else router.replace("/home");
  }

  return (
    <main className="bg-gray-0 flex flex-1 flex-col pt-[env(safe-area-inset-top)]">
      <TopBar
        title="알림"
        left={
          <button
            type="button"
            aria-label="이전 화면"
            onClick={handleBack}
            className="flex size-6 cursor-pointer items-center justify-center"
          >
            <NavArrowBackIcon />
          </button>
        }
      />

      {session.isPending ? (
        <ContentNotice message="로그인 상태를 확인하고 있어요." />
      ) : session.isError ? (
        <ContentNotice
          message="로그인 상태를 확인하지 못했어요."
          error
          onRetry={() => void session.refetch()}
        />
      ) : !session.data ? (
        <div className="flex flex-col items-center gap-2 pt-10">
          <p className="typo-body2-medium text-gray-600">로그인 후 알림을 확인할 수 있어요.</p>
          <Link href="/login" className="typo-body2-semibold text-primary-500">
            로그인하기
          </Link>
        </div>
      ) : query.isPending ? (
        <ContentNotice message="알림을 불러오고 있어요." />
      ) : query.isError &&
        (!query.data || notifications.some((item) => item.notificationId < 0)) ? (
        <ContentNotice
          message="알림을 불러오지 못했어요."
          error
          onRetry={() => void query.refetch()}
        />
      ) : notifications.length === 0 ? (
        <p className="typo-body2-medium px-medium mt-10 text-center text-gray-600">
          아직 받은 알림이 없어요.
        </p>
      ) : (
        <ul aria-label="받은 알림" className="px-medium mt-[13px]">
          {notifications.map((notification) => (
            <li key={notification.notificationId} className="border-b border-gray-200">
              <button
                type="button"
                disabled={notification.isRead || notification.notificationId < 0 || read.isPending}
                onClick={() => read.mutate(notification.notificationId)}
                className="py-medium grid min-h-[74px] w-full grid-cols-[20px_minmax(0,1fr)_auto] items-start gap-x-3 text-left enabled:cursor-pointer"
              >
                <CheckCircleIcon size={20} className="text-black" />
                <span className="min-w-0">
                  <span className="typo-body1-semibold block text-black">{notification.title}</span>
                  <span className="typo-caption1-medium mt-0.5 block break-words whitespace-pre-line text-gray-600">
                    {notification.body}
                  </span>
                </span>
                <span className="typo-caption2-medium whitespace-nowrap text-gray-600">
                  {notification.isRead ? "읽음" : receivedAtLabel(notification.createdAt)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {read.error && (
        <p
          role="alert"
          className="px-medium typo-caption1-medium text-primary-500 py-2 text-center"
        >
          {read.error.message}
        </p>
      )}
      {query.hasNextPage && (
        <button
          type="button"
          disabled={query.isFetchingNextPage}
          onClick={() => void query.fetchNextPage()}
          className="typo-body2-medium py-4 text-gray-600 underline enabled:cursor-pointer"
        >
          {query.isFetchingNextPage
            ? "불러오는 중..."
            : query.isFetchNextPageError
              ? "다시 시도"
              : "더보기"}
        </button>
      )}
    </main>
  );
}
