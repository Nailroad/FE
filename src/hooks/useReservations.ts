"use client";

import {
  type InfiniteData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { ApiError } from "@/apis/client";
import { uploadImages } from "@/apis/images";
import {
  cancelReservation,
  createReservation,
  createReservationReview,
  getCurrentReservation,
  getPastReservations,
  getReservation,
} from "@/apis/reservation";
import type {
  CreateReservationRequest,
  RefundAccountRequest,
  ReservationDetail,
  ReservationPage,
} from "@/types/reservation";

import { authSessionQuery, useAuthSession } from "./useAuthSession";

export function useCurrentReservation() {
  const session = useAuthSession();
  const auth = session.data;

  const query = useQuery({
    queryKey: ["reservations", auth?.user.userId, "current"],
    enabled: Boolean(auth),
    queryFn: () => getCurrentReservation(auth!.accessToken),
  });
  return { session, query };
}

export function usePastReservations() {
  const session = useAuthSession();
  const auth = session.data;

  const query = useInfiniteQuery({
    queryKey: ["reservations", auth?.user.userId, "past"],
    enabled: Boolean(auth),
    initialPageParam: undefined as number | undefined,
    queryFn: ({ pageParam }) => getPastReservations(auth!.accessToken, pageParam),
    getNextPageParam: ({ nextCursor }) => nextCursor ?? undefined,
  });
  return { session, query };
}

export function useReservation(reservationId: number) {
  const session = useAuthSession();
  const auth = session.data;

  const query = useQuery({
    queryKey: ["reservations", auth?.user.userId, "detail", reservationId],
    enabled: Boolean(auth),
    queryFn: () => getReservation(auth!.accessToken, reservationId),
    retry: (count, error) => !(error instanceof ApiError && error.status === 404) && count < 2,
  });
  return { session, query };
}

export function useReservationActions() {
  const queryClient = useQueryClient();

  async function requireSession() {
    const auth = await queryClient.fetchQuery(authSessionQuery);
    if (!auth) throw new ApiError("AUTH_REQUIRED", "로그인 후 이용해 주세요.", 401);
    return auth;
  }

  async function refreshReservations(userId: number) {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["reservations", userId] }),
      queryClient.invalidateQueries({ queryKey: ["customer-estimates", userId] }),
    ]);
  }

  const create = useMutation({
    mutationFn: async (body: CreateReservationRequest) => {
      const auth = await requireSession();
      const result = await createReservation(auth.accessToken, body);
      return { result, userId: auth.user.userId };
    },
    onSuccess: ({ userId }) => refreshReservations(userId),
  });

  const cancel = useMutation({
    gcTime: 0,
    mutationFn: async ({
      reservationId,
      refundAccount,
    }: {
      reservationId: number;
      refundAccount?: RefundAccountRequest;
    }) => {
      const auth = await requireSession();
      const result = await cancelReservation(auth.accessToken, reservationId, refundAccount);
      return { result, userId: auth.user.userId };
    },
    onSuccess: async ({ userId, result }) => {
      await queryClient.cancelQueries({ queryKey: ["reservations", userId] });
      queryClient.setQueryData<ReservationDetail>(
        ["reservations", userId, "detail", result.reservationId],
        (previous) =>
          previous && {
            ...previous,
            status: "CANCELLED",
            cancelledBy: "CUSTOMER",
            deposit: null,
            refundable: false,
          },
      );
      queryClient.setQueryData<Awaited<ReturnType<typeof getCurrentReservation>>>(
        ["reservations", userId, "current"],
        (previous) => (previous?.reservationId === result.reservationId ? null : previous),
      );
      await refreshReservations(userId);
    },
  });

  const review = useMutation({
    gcTime: 0,
    mutationFn: async ({
      reservationId,
      userId,
      rating,
      content,
      files,
    }: {
      reservationId: number;
      userId: number;
      rating: number;
      content: string;
      files: File[];
    }) => {
      const auth = await requireSession();
      if (auth.user.userId !== userId)
        throw new ApiError("AUTH_REQUIRED", "로그인 후 이용해 주세요.", 401);
      const imageKeys = await uploadImages({
        accessToken: auth.accessToken,
        purpose: "REVIEW",
        files,
      });
      if (imageKeys.length !== files.length) throw new Error("사진을 올리지 못했어요.");
      const result = await createReservationReview(auth.accessToken, reservationId, {
        rating,
        content,
        imageKeys,
      });
      return { result, userId, reservationId };
    },
    onSuccess: async ({ userId, reservationId }) => {
      const pastKey = ["reservations", userId, "past"];
      await queryClient.cancelQueries({ queryKey: pastKey });
      queryClient.setQueryData<InfiniteData<ReservationPage>>(
        pastKey,
        (previous) =>
          previous && {
            ...previous,
            pages: previous.pages.map((page) => ({
              ...page,
              items: page.items.map((item) =>
                item.reservationId === reservationId ? { ...item, isReviewed: true } : item,
              ),
            })),
          },
      );
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: pastKey }),
        queryClient.invalidateQueries({ queryKey: ["shop-reviews"] }),
        queryClient.invalidateQueries({ queryKey: ["shop-review-summary"] }),
        queryClient.invalidateQueries({ queryKey: ["shop"] }),
        queryClient.invalidateQueries({ queryKey: ["shops"] }),
      ]);
    },
  });

  return { create, cancel, review };
}
