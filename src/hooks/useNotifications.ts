"use client";

import {
  type InfiniteData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { ApiError } from "@/apis/client";
import {
  deleteNotification,
  getNotifications,
  getUnreadNotifications,
  readNotifications,
} from "@/apis/notification";
import { authSessionQuery, useAuthSession } from "@/hooks/useAuthSession";
import { MOCK_NOTIFICATIONS } from "@/mocks/notifications";
import type { NotificationPage } from "@/types/notification";

export function useNotifications() {
  const session = useAuthSession();
  const auth = session.isError ? undefined : session.data;
  const query = useInfiniteQuery({
    queryKey: ["notifications", auth?.user.userId],
    enabled: !!auth,
    staleTime: 0,
    initialPageParam: undefined as number | undefined,
    queryFn: async ({ pageParam }) => {
      const page = await getNotifications(auth!.accessToken, pageParam);
      // TODO(mock): 서버에 데이터가 생기면 삭제
      if (
        process.env.NEXT_PUBLIC_USE_MOCK_FALLBACK === "true" &&
        pageParam === undefined &&
        page.items.length === 0 &&
        !page.hasNext
      ) {
        return { ...page, items: MOCK_NOTIFICATIONS, size: MOCK_NOTIFICATIONS.length };
      }
      return page;
    },
    getNextPageParam: (page) => (page.hasNext ? (page.nextCursor ?? undefined) : undefined),
  });
  return { session, query };
}

export function useUnreadNotifications() {
  const session = useAuthSession();
  const auth = session.isError ? undefined : session.data;
  return useQuery({
    queryKey: ["notifications-unread", auth?.user.userId],
    enabled: !!auth,
    staleTime: 0,
    refetchInterval: 30_000,
    queryFn: async () => {
      const data = await getUnreadNotifications(auth!.accessToken);
      return data;
    },
  });
}

export function useReadNotification() {
  const queryClient = useQueryClient();
  const session = useAuthSession();
  return useMutation({
    retry: false,
    mutationFn: async (notificationIds: number[]) => {
      const auth = await queryClient.fetchQuery(authSessionQuery);
      if (!auth || auth.user.userId !== session.data?.user.userId)
        throw new ApiError("AUTH_REQUIRED", "로그인 후 이용해 주세요.", 401);
      if (!notificationIds.length || notificationIds.some((id) => id <= 0))
        throw new ApiError("NOTIFICATION_NOT_FOUND", "알림을 찾을 수 없어요.", 404);
      await readNotifications(auth.accessToken, notificationIds);
      return { userId: auth.user.userId, notificationIds };
    },
    onSuccess: async ({ userId, notificationIds }) => {
      const listKey = ["notifications", userId];
      await queryClient.cancelQueries({ queryKey: listKey });
      queryClient.setQueryData<InfiniteData<NotificationPage>>(
        listKey,
        (data) =>
          data && {
            ...data,
            pages: data.pages.map((page) => ({
              ...page,
              items: page.items.map((item) =>
                notificationIds.includes(item.notificationId) ? { ...item, isRead: true } : item,
              ),
            })),
          },
      );
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: listKey }),
        queryClient.invalidateQueries({ queryKey: ["notifications-unread", userId] }),
      ]);
    },
  });
}

export function useDeleteNotification() {
  const queryClient = useQueryClient();
  const session = useAuthSession();

  return useMutation({
    retry: false,
    mutationFn: async (notificationId: number) => {
      const auth = await queryClient.fetchQuery(authSessionQuery);
      if (!auth || auth.user.userId !== session.data?.user.userId)
        throw new ApiError("AUTH_REQUIRED", "로그인 후 이용해 주세요.", 401);
      if (notificationId <= 0)
        throw new ApiError("NOTIFICATION_NOT_FOUND", "알림을 찾을 수 없어요.", 404);

      await deleteNotification(auth.accessToken, notificationId);
      return { userId: auth.user.userId, notificationId };
    },
    onSuccess: async ({ userId, notificationId }) => {
      const listKey = ["notifications", userId];
      await queryClient.cancelQueries({ queryKey: listKey });
      queryClient.setQueryData<InfiniteData<NotificationPage>>(listKey, (data) => {
        if (!data) return data;
        return {
          ...data,
          pages: data.pages.map((page) => {
            const items = page.items.filter((item) => item.notificationId !== notificationId);
            return { ...page, items, size: items.length };
          }),
        };
      });
      void queryClient.invalidateQueries({ queryKey: listKey });
      void queryClient.invalidateQueries({ queryKey: ["notifications-unread", userId] });
    },
  });
}
