/**
 * 사장님 매칭 탭 API (견적 / 예약)
 * - 견적은 샵 기준 (shopId = 내 샵 조회의 shopId), 예약은 로그인한 사장님 기준
 */

import type {
  EstimateProposalRequest,
  OwnerReservationDetail,
  OwnerReservationFilter,
  OwnerReservationPage,
  ShopEstimateDetail,
  ShopEstimateFilter,
  ShopEstimatePage,
} from "@/types/ownerMatching";

import { apiGet, apiRequest } from "./client";

const estimatesPath = (shopId: number) => `/api/v1/shops/${shopId}/estimates`;
const reservationsPath = "/api/v1/owner/reservations";

/** 견적 요청 목록 (최신순) */
export function getShopEstimates(
  accessToken: string,
  shopId: number,
  status: ShopEstimateFilter,
  cursor?: number,
) {
  return apiGet<ShopEstimatePage>(estimatesPath(shopId), { status, cursor }, accessToken);
}

/** 견적 요청 상세 */
export function getShopEstimate(accessToken: string, shopId: number, estimateResponseId: number) {
  return apiGet<ShopEstimateDetail>(
    `${estimatesPath(shopId)}/${estimateResponseId}`,
    undefined,
    accessToken,
  );
}

/** 견적 전달하기 (이미 답했거나 만료면 409) */
export function sendEstimateProposal(
  accessToken: string,
  shopId: number,
  estimateResponseId: number,
  body: EstimateProposalRequest,
) {
  return apiRequest<unknown>(`${estimatesPath(shopId)}/${estimateResponseId}/proposal`, {
    method: "POST",
    accessToken,
    body,
  });
}

/** 시술 불가 (사유 20자까지) */
export function declineEstimate(
  accessToken: string,
  shopId: number,
  estimateResponseId: number,
  reason: string,
) {
  return apiRequest<unknown>(`${estimatesPath(shopId)}/${estimateResponseId}/decline`, {
    method: "POST",
    accessToken,
    body: { reason },
  });
}

/** 예약 목록 (최근 신청순) */
export function getOwnerReservations(
  accessToken: string,
  status: OwnerReservationFilter,
  cursor?: number,
) {
  return apiGet<OwnerReservationPage>(reservationsPath, { status, cursor }, accessToken);
}

/** 예약 상세 */
export function getOwnerReservation(accessToken: string, reservationId: number) {
  return apiGet<OwnerReservationDetail>(
    `${reservationsPath}/${reservationId}`,
    undefined,
    accessToken,
  );
}

/** 예약 승인 / 거절 / 최종 확정 */
export function changeOwnerReservation(
  accessToken: string,
  reservationId: number,
  action: "approve" | "reject" | "confirm",
) {
  return apiRequest<unknown>(`${reservationsPath}/${reservationId}/${action}`, {
    method: "PATCH",
    accessToken,
  });
}
