"use client";

import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { ApiError } from "@/apis/client";
import { getReservation } from "@/apis/reservation";
import ContentNotice from "@/components/common/ContentNotice";
import TopBar from "@/components/common/TopBar";
import CheckCircleIcon from "@/components/icons/CheckCircleIcon";
import NavArrowBackIcon from "@/components/icons/NavArrowBackIcon";
import { reservationTimestamp } from "@/components/matching/reservationPresentation";
import {
  useDeleteNotification,
  useNotifications,
  useReadNotification,
} from "@/hooks/useNotifications";
import type { NotificationItem } from "@/types/notification";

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
  const client = useQueryClient();
  const [openingSnapshot, setOpeningSnapshot] = useState<{
    notifications: NotificationItem[];
    hasNextPage: boolean;
  } | null>(null);
  const [openError, setOpenError] = useState("");
  const { session, query } = useNotifications();
  const read = useReadNotification();
  const remove = useDeleteNotification();
  const notifications =
    openingSnapshot?.notifications ?? query.data?.pages.flatMap((page) => page.items) ?? [];
  const opening = openingSnapshot !== null;
  const attempted = useRef(new Set<number>());
  const openingRef = useRef<symbol | null>(null);
  const readingRef = useRef(false);

  // Next.js Activity는 페이지 상태를 보존하므로 화면을 떠날 때 이동 중인 목록을 초기화한다.
  useLayoutEffect(() => {
    return () => {
      openingRef.current = null;
      setOpeningSnapshot(null);
      setOpenError("");
    };
  }, []);

  const { mutate, isPending } = read;
  useEffect(() => {
    if (!query.data || query.isError || isPending || openingRef.current || readingRef.current)
      return;
    const ids = query.data.pages
      .flatMap((page) => page.items)
      .filter(
        (item) =>
          !item.isRead && item.notificationId > 0 && !attempted.current.has(item.notificationId),
      )
      .map((item) => item.notificationId);
    if (!ids.length) return;
    ids.forEach((id) => attempted.current.add(id));
    readingRef.current = true;
    mutate(ids, {
      onSettled: () => {
        readingRef.current = false;
      },
    });
  }, [query.data, query.isError, isPending, mutate, opening]);

  async function openNotification(notification: NotificationItem) {
    const auth = session.data;
    const { targetId, type, notificationId } = notification;
    if (!auth || targetId <= 0 || notificationId <= 0 || openingRef.current || readingRef.current)
      return;
    setOpenError("");
    const openingToken = Symbol();
    openingRef.current = openingToken;
    setOpeningSnapshot({ notifications, hasNextPage: query.hasNextPage });

    try {
      let href: string;
      switch (type) {
        case "ESTIMATE_REQUESTED":
          href = `/owner/matching/quote/${targetId}`;
          break;
        case "ESTIMATE_PROPOSED":
        case "ESTIMATE_DECLINED":
          href = `/matching/quote/${targetId}`;
          break;
        case "SHOP_APPROVED":
        case "SHOP_REJECTED":
          href = "/my";
          break;
        case "RESERVATION_REQUESTED":
        case "RESERVATION_DEPOSIT_CONFIRMED":
          href = `/owner/matching/reservation/${targetId}`;
          break;
        case "RESERVATION_DEPOSIT_PENDING":
        case "RESERVATION_REJECTED":
        case "REFUND_COMPLETED":
          href = `/matching/reservation/${targetId}`;
          break;
        case "RESERVATION_CONFIRMED":
        case "RESERVATION_CANCELLED":
        case "RESERVATION_REMINDER":
          href = `/matching/reservation/${targetId}`;
          if (auth.user.accountType !== "SHOP_OWNER") break;

          // 사장님 계정도 고객으로 예약할 수 있어 예약자 조회로 진입 화면 구분
          try {
            await client.fetchQuery({
              queryKey: ["reservations", auth.user.userId, "detail", targetId],
              queryFn: () => getReservation(auth.accessToken, targetId),
              retry: false,
            });
          } catch (error) {
            if (!(error instanceof ApiError) || (error.status !== 403 && error.status !== 404))
              throw error;
            href = `/owner/matching/reservation/${targetId}`;
          }
          break;
        default:
          throw new Error("이동할 알림 정보를 확인하지 못했어요.");
      }

      if (openingRef.current !== openingToken) return;
      router.prefetch(href);

      // 삭제 성공 후에도 이동이 끝날 때까지 기존 목록을 보여준다.
      await remove.mutateAsync(notificationId);
      if (openingRef.current !== openingToken) return;
      if (
        type === "ESTIMATE_PROPOSED" ||
        type === "ESTIMATE_DECLINED" ||
        type === "RESERVATION_REJECTED"
      ) {
        void client.invalidateQueries({ queryKey: ["customer-estimates", auth.user.userId] });
      }
      router.push(href);
    } catch (error) {
      if (openingRef.current !== openingToken) return;
      setOpenError(error instanceof Error ? error.message : "알림을 확인하지 못했어요.");
      openingRef.current = null;
      setOpeningSnapshot(null);
    }
  }

  function handleBack() {
    if (window.history.length > 1) router.back();
    else router.replace("/home");
  }

  return (
    <main className="bg-gray-0 flex flex-1 flex-col">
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
        <ContentNotice loading message="로그인 상태를 확인하고 있어요." />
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
        <ContentNotice loading message="알림을 불러오고 있어요." />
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
                disabled={
                  notification.notificationId <= 0 ||
                  notification.targetId <= 0 ||
                  opening ||
                  read.isPending
                }
                onClick={() => void openNotification(notification)}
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
      {openError && (
        <p
          role="alert"
          className="px-medium typo-caption1-medium text-primary-500 py-2 text-center"
        >
          {openError}
        </p>
      )}
      {read.error && (
        <p
          role="alert"
          className="px-medium typo-caption1-medium text-primary-500 py-2 text-center"
        >
          {read.error.message}
        </p>
      )}
      {(openingSnapshot?.hasNextPage ?? query.hasNextPage) && (
        <button
          type="button"
          disabled={opening || query.isFetchingNextPage}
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
