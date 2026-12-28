import type {
  AdminDepositItem,
  AdminDesigns,
  AdminEstimateItem,
  AdminEstimateResponse,
  AdminEventInput,
  AdminEventItem,
  AdminMagazineInput,
  AdminMagazineItem,
  AdminPage,
  AdminReservationItem,
  AdminReservationResponse,
  AdminReviewPage,
  AdminShopDetail,
  AdminShopPage,
  AdminToken,
  RefundItem,
  ReviewInput,
} from "@/types/adminApi";

import { ApiError, apiGet, apiRequest } from "./client";

const base = "/api/v1/admin";
function realId(id: number) {
  if (!Number.isSafeInteger(id) || id <= 0)
    throw new ApiError("INVALID_ID", "예시 데이터는 변경할 수 없어요.", 400);
  return id;
}

export const loginAdmin = (loginId: string, password: string) =>
  apiRequest<AdminToken>(base + "/auth/login", { method: "POST", body: { loginId, password } });
export const adminShops = (token: string, status?: string) =>
  apiGet<AdminShopPage>(base + "/shops", { approvalStatus: status }, token);
export const adminShop = (token: string, id: number) =>
  apiGet<AdminShopDetail>(base + "/shops/" + realId(id), undefined, token);
export const deleteAdminShop = (token: string, id: number) =>
  apiRequest<void>(base + "/shops/" + realId(id), { method: "DELETE", accessToken: token });
export const approveShop = (token: string, id: number) =>
  apiRequest<void>(base + "/shops/" + realId(id) + "/approve", {
    method: "PATCH",
    accessToken: token,
  });
export const rejectShop = (token: string, id: number, reason: string) =>
  apiRequest<void>(base + "/shops/" + realId(id) + "/reject", {
    method: "PATCH",
    accessToken: token,
    body: { reason },
  });
export const adminDesigns = (token: string, id: number) =>
  apiGet<AdminDesigns>(base + "/shops/" + realId(id) + "/designs", undefined, token);
export const registerAdminDesign = (
  token: string,
  id: number,
  body: { imageKey: string; imageWidth: number; imageHeight: number },
) =>
  apiRequest<void>(base + "/shops/" + realId(id) + "/designs", {
    method: "POST",
    accessToken: token,
    body,
  });
export const changeAdminDesign = (
  token: string,
  shopId: number,
  designId: number,
  visible: boolean,
) =>
  apiRequest<void>(base + "/shops/" + realId(shopId) + "/designs/" + realId(designId), {
    method: "PATCH",
    accessToken: token,
    body: { visible },
  });
export const deleteAdminDesign = (token: string, shopId: number, designId: number) =>
  apiRequest<void>(base + "/shops/" + realId(shopId) + "/designs/" + realId(designId), {
    method: "DELETE",
    accessToken: token,
  });
export const adminReviews = (token: string, reviewed: boolean, cursor?: number) =>
  apiGet<AdminReviewPage>(base + "/designs", { reviewed: String(reviewed), cursor }, token);
export const saveAdminReview = (token: string, id: number, body: ReviewInput) =>
  apiRequest<void>(base + "/designs/" + realId(id) + "/review", {
    method: "PUT",
    accessToken: token,
    body,
  });
export const adminDeposits = (token: string) =>
  apiGet<AdminDepositItem[]>(base + "/reservations/deposits", undefined, token);
export const adminRefunds = (token: string) =>
  apiGet<RefundItem[]>(base + "/reservations/refunds", undefined, token);
export const confirmDeposit = (token: string, id: number) =>
  apiRequest<void>(base + "/reservations/" + realId(id) + "/deposit-confirm", {
    method: "PATCH",
    accessToken: token,
  });
export const completeRefund = (token: string, id: number) =>
  apiRequest<void>(base + "/reservations/" + realId(id) + "/refund-complete", {
    method: "PATCH",
    accessToken: token,
  });
export const adminEvents = (token: string) =>
  apiGet<{ totalCount: number; events: AdminEventItem[] }>(base + "/events", undefined, token);
export const adminMagazines = (token: string) =>
  apiGet<{ totalCount: number; magazines: AdminMagazineItem[] }>(
    base + "/magazines",
    undefined,
    token,
  );
export const createEvent = (token: string, body: AdminEventInput) =>
  apiRequest<void>(base + "/events", { method: "POST", accessToken: token, body });
export const updateEvent = (token: string, id: number, body: Partial<AdminEventInput>) =>
  apiRequest<void>(base + "/events/" + realId(id), { method: "PATCH", accessToken: token, body });
export const deleteEvent = (token: string, id: number) =>
  apiRequest<void>(base + "/events/" + realId(id), { method: "DELETE", accessToken: token });
export const createMagazine = (token: string, body: AdminMagazineInput) =>
  apiRequest<void>(base + "/magazines", { method: "POST", accessToken: token, body });
export const updateMagazine = (token: string, id: number, body: Partial<AdminMagazineInput>) =>
  apiRequest<void>(base + "/magazines/" + realId(id), {
    method: "PATCH",
    accessToken: token,
    body,
  });
export const deleteMagazine = (token: string, id: number) =>
  apiRequest<void>(base + "/magazines/" + realId(id), { method: "DELETE", accessToken: token });
export const adminEstimates = (token: string, status: string, cursor?: number) =>
  apiGet<AdminPage<AdminEstimateItem>>(base + "/estimates", { status, cursor }, token);
export const adminEstimate = (token: string, id: number) =>
  apiGet<AdminEstimateResponse>(base + "/estimates/" + realId(id), undefined, token);
export const adminReservations = (token: string, status: string, cursor?: number) =>
  apiGet<AdminPage<AdminReservationItem>>(base + "/reservations", { status, cursor }, token);
export const adminReservation = (token: string, id: number) =>
  apiGet<AdminReservationResponse>(base + "/reservations/" + realId(id), undefined, token);
export const cancelAdminReservation = (token: string, id: number, reason: string) =>
  apiRequest<void>(base + "/reservations/" + realId(id) + "/cancel", {
    method: "PATCH",
    accessToken: token,
    body: { reason },
  });
