"use client";

/**
 * 사장님 매칭 탭 - 견적 / 예약 조회 + 처리
 * - 견적 API는 shopId가 필요해서 내 샵 조회(useOwnerShop)가 끝난 뒤 요청
 * - 처리(전달 / 거절 / 승인 / 확정) 후에는 목록 · 상세를 새로 받음
 */

import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { ApiError } from "@/apis/client";
import {
  changeOwnerReservation,
  declineEstimate,
  getOwnerReservation,
  getOwnerReservations,
  getShopEstimate,
  getShopEstimates,
  sendEstimateProposal,
} from "@/apis/ownerMatching";
import { MOCK_OWNER_DEPOSIT_RESERVATION, MOCK_OWNER_RESERVATIONS } from "@/mocks/ownerReservation";
import type {
  EstimateProposalRequest,
  OwnerReservationFilter,
  ShopEstimateFilter,
} from "@/types/ownerMatching";

import { authSessionQuery, useAuthSession } from "./useAuthSession";
import { useOwnerShop } from "./useOwnerShop";

// 없는 견적 / 예약(404)은 다시 요청하지 않음
const retryUnlessNotFound = (count: number, error: Error) =>
  !(error instanceof ApiError && error.status === 404) && count < 2;

export function useOwnerEstimates(filter: ShopEstimateFilter) {
  const { session, query: shop } = useOwnerShop();
  const accessToken = session.data?.accessToken;
  const shopId = shop.data?.shopId;

  const query = useInfiniteQuery({
    queryKey: ["owner-estimates", shopId, filter],
    enabled: Boolean(accessToken && shopId),
    initialPageParam: undefined as number | undefined,
    queryFn: ({ pageParam }) => getShopEstimates(accessToken!, shopId!, filter, pageParam),
    getNextPageParam: (page) => (page.hasNext ? (page.nextCursor ?? undefined) : undefined),
  });
  return { session, shop, query };
}

export function useOwnerEstimate(estimateResponseId: number) {
  const { session, query: shop } = useOwnerShop();
  const accessToken = session.data?.accessToken;
  const shopId = shop.data?.shopId;

  const query = useQuery({
    queryKey: ["owner-estimates", shopId, "detail", estimateResponseId],
    enabled: Boolean(accessToken && shopId),
    queryFn: () => getShopEstimate(accessToken!, shopId!, estimateResponseId),
    retry: retryUnlessNotFound,
  });
  return { session, shop, query };
}

export function useOwnerReservations(filter: OwnerReservationFilter) {
  const session = useAuthSession();
  const accessToken = session.data?.accessToken;

  const query = useInfiniteQuery({
    queryKey: ["owner-reservations", session.data?.user.userId, filter],
    enabled: Boolean(accessToken),
    initialPageParam: undefined as number | undefined,
    queryFn: async ({ pageParam }) => {
      const page = await getOwnerReservations(accessToken!, filter, pageParam);
      // TODO(mock): 서버에 데이터가 생기면 삭제
      if (
        !session.isError &&
        session.data?.user.accountType === "SHOP_OWNER" &&
        process.env.NEXT_PUBLIC_USE_MOCK_FALLBACK === "true" &&
        pageParam === undefined &&
        !page.hasNext &&
        page.items.length === 0 &&
        page.totalCount === 0 &&
        (filter === "ALL" || filter === "DEPOSIT_PENDING")
      ) {
        if (filter !== "ALL") {
          const all = await getOwnerReservations(accessToken!, "ALL");
          if (all.items.length || all.hasNext || all.totalCount > 0) return page;
        }
        return {
          ...page,
          items: MOCK_OWNER_RESERVATIONS,
          totalCount: MOCK_OWNER_RESERVATIONS.length,
        };
      }
      return page;
    },
    getNextPageParam: (page) => (page.hasNext ? (page.nextCursor ?? undefined) : undefined),
  });
  return { session, query };
}

export function useOwnerReservation(reservationId: number) {
  const session = useAuthSession();
  const accessToken = session.data?.accessToken;

  const query = useQuery({
    queryKey: ["owner-reservations", session.data?.user.userId, "detail", reservationId],
    enabled: Boolean(accessToken),
    queryFn: () => {
      // TODO(mock): 서버에 데이터가 생기면 삭제
      if (reservationId < 0) {
        if (
          !session.isError &&
          session.data?.user.accountType === "SHOP_OWNER" &&
          process.env.NEXT_PUBLIC_USE_MOCK_FALLBACK === "true" &&
          reservationId === MOCK_OWNER_DEPOSIT_RESERVATION.reservationId
        )
          return MOCK_OWNER_DEPOSIT_RESERVATION;
        throw new ApiError("RESERVATION_NOT_FOUND", "예약을 찾을 수 없어요.", 404);
      }
      return getOwnerReservation(accessToken!, reservationId);
    },
    retry: retryUnlessNotFound,
  });
  return { session, query };
}

type EstimateAction =
  { type: "propose"; body: EstimateProposalRequest } | { type: "decline"; reason: string };

/** 견적 전달 / 시술 불가 */
export function useOwnerEstimateAction(shopId: number, estimateResponseId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    retry: false,
    mutationFn: async (action: EstimateAction) => {
      const auth = await queryClient.fetchQuery(authSessionQuery);
      if (!auth) throw new ApiError("AUTH_REQUIRED", "로그인 후 이용해 주세요.", 401);
      return action.type === "propose"
        ? sendEstimateProposal(auth.accessToken, shopId, estimateResponseId, action.body)
        : declineEstimate(auth.accessToken, shopId, estimateResponseId, action.reason);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["owner-estimates", shopId] }),
  });
}

/** 예약 승인 / 거절 / 최종 확정 */
export function useOwnerReservationAction(reservationId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    retry: false,
    mutationFn: async (action: "approve" | "reject" | "confirm") => {
      if (reservationId <= 0)
        throw new ApiError("RESERVATION_NOT_FOUND", "예약을 찾을 수 없어요.", 404);
      const auth = await queryClient.fetchQuery(authSessionQuery);
      if (!auth) throw new ApiError("AUTH_REQUIRED", "로그인 후 이용해 주세요.", 401);
      return changeOwnerReservation(auth.accessToken, reservationId, action);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["owner-reservations"] }),
  });
}
