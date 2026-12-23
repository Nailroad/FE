"use client";

import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { ApiError } from "@/apis/client";
import {
  cancelReservation,
  createReservation,
  getCurrentReservation,
  getPastReservations,
  getReservation,
} from "@/apis/reservation";
import type {
  CreateReservationRequest,
  RefundAccountRequest,
  ReservationDetail,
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

  return { create, cancel };
}
