import type {
  CreateReservationRequest,
  CreateReviewRequest,
  CurrentReservation,
  RefundAccountRequest,
  ReservationDetail,
  ReservationPage,
} from "@/types/reservation";

import { apiGet, apiRequest } from "./client";

const path = "/api/v1/reservations";

export function getCurrentReservation(accessToken: string) {
  return apiGet<CurrentReservation | null>(`${path}/current`, undefined, accessToken);
}

export function getPastReservations(accessToken: string, cursor?: number) {
  return apiGet<ReservationPage>(`${path}/past`, { cursor }, accessToken);
}

export function getReservation(accessToken: string, reservationId: number) {
  return apiGet<ReservationDetail>(`${path}/${reservationId}`, undefined, accessToken);
}

export function createReservation(accessToken: string, body: CreateReservationRequest) {
  return apiRequest<{ reservationId: number }>(path, { method: "POST", accessToken, body });
}

export function cancelReservation(
  accessToken: string,
  reservationId: number,
  body?: RefundAccountRequest,
) {
  return apiRequest<{ reservationId: number; refundable: boolean }>(
    `${path}/${reservationId}/cancel`,
    { method: "PATCH", accessToken, body },
  );
}

export function createReservationReview(
  accessToken: string,
  reservationId: number,
  body: CreateReviewRequest,
) {
  return apiRequest<{ reviewId: number }>(`${path}/${reservationId}/review`, {
    method: "POST",
    accessToken,
    body,
  });
}
