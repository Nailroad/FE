/**
 * 사장님 샵 / 디자이너 API
 * - 모두 로그인 토큰 필요 (샵 상세 조회만 비로그인 가능)
 * - 샵 수정 · 디자이너 API는 승인된 샵만 가능
 */

import type {
  DesignerRequest,
  DesignerResponse,
  ShopDetailResponse,
  ShopRegistrationRequest,
  ShopRegistrationResponse,
  ShopUpdateRequest,
  ShopUpdateResponse,
} from "@/types/shop";

import { apiRequest } from "./client";

/** 샵 신청 (온보딩) */
export function createShop(accessToken: string, body: ShopRegistrationRequest) {
  return apiRequest<ShopRegistrationResponse>("/api/v1/shops", { method: "POST", accessToken, body });
}

/** 샵 상세 조회 */
export function getShop(accessToken: string, shopId: number) {
  return apiRequest<ShopDetailResponse>(`/api/v1/shops/${shopId}`, { accessToken });
}

/** 샵 정보 수정 */
export function updateShop(accessToken: string, shopId: number, body: ShopUpdateRequest) {
  return apiRequest<ShopUpdateResponse>(`/api/v1/shops/${shopId}`, { method: "PATCH", accessToken, body });
}

/** 디자이너 추가 */
export function createDesigner(accessToken: string, shopId: number, body: DesignerRequest) {
  return apiRequest<DesignerResponse>(`/api/v1/shops/${shopId}/designers`, {
    method: "POST",
    accessToken,
    body,
  });
}

/** 디자이너 수정 (백엔드가 PUT / PATCH가 아닌 POST) */
export function updateDesigner(
  accessToken: string,
  shopId: number,
  designerId: number,
  body: Partial<DesignerRequest>,
) {
  return apiRequest<DesignerResponse>(`/api/v1/shops/${shopId}/designers/${designerId}`, {
    method: "POST",
    accessToken,
    body,
  });
}

/** 디자이너 삭제 */
export function deleteDesigner(accessToken: string, shopId: number, designerId: number) {
  return apiRequest<void>(`/api/v1/shops/${shopId}/designers/${designerId}`, {
    method: "DELETE",
    accessToken,
  });
}
