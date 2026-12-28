/**
 * 샵 / 디자이너 / 리뷰 API
 * - 조회(목록 / 상세 / 리뷰)는 비로그인 가능. 토큰을 주면 찜 여부가 반영됨
 * - 나머지는 로그인 토큰 필요. 샵 수정 · 디자이너 API는 승인된 샵만 가능
 */

import type { DesignListItem } from "@/types/design";
import type {
  DesignerRequest,
  DesignerResponse,
  OwnerShopResponse,
  ShopDesignRegistrationRequest,
  ShopDesignRegistrationResponse,
  ShopDesignResponse,
  ShopDetailResponse,
  ShopListParams,
  ShopListResponse,
  ShopRegistrationRequest,
  ShopRegistrationResponse,
  ShopReviewListResponse,
  ShopReviewSummary,
  ShopUpdateRequest,
  ShopUpdateResponse,
} from "@/types/shop";

import { apiGet, apiRequest } from "./client";

/** 샵 신청 (온보딩) */
export function createShop(accessToken: string, body: ShopRegistrationRequest) {
  return apiRequest<ShopRegistrationResponse>("/api/v1/shops", {
    method: "POST",
    accessToken,
    body,
  });
}

/** 내 샵 및 입점 상태 조회 */
export function getOwnerShop(accessToken: string) {
  return apiGet<OwnerShopResponse | null>("/api/v1/owner/shop", undefined, accessToken);
}

/** 샵 목록 조회 (이름 검색 / 지도 범위 / 정렬) */
export function getShops(params: ShopListParams, accessToken?: string, signal?: AbortSignal) {
  return apiGet<ShopListResponse>("/api/v1/shops", params, accessToken, signal);
}

/** 샵 상세 조회 */
export function getShop(shopId: number, accessToken?: string) {
  return apiGet<ShopDetailResponse>(`/api/v1/shops/${shopId}`, undefined, accessToken);
}

/** 내 샵 삭제 */
export function deleteOwnerShop(accessToken: string, shopId: number) {
  return apiRequest<void>(`/api/v1/shops/${shopId}`, { method: "DELETE", accessToken });
}

/** 고객용 샵 디자인 목록 조회 */
export function getPublicShopDesigns(shopId: number, accessToken?: string) {
  return apiGet<DesignListItem[]>(`/api/v1/shops/${shopId}/designs`, undefined, accessToken);
}

/** 샵 찜 추가 / 해제 (이미 그 상태여도 성공) */
export function setShopLike(accessToken: string, shopId: number, liked: boolean) {
  return apiRequest<void>(`/api/v1/shops/${shopId}/like`, {
    method: liked ? "PUT" : "DELETE",
    accessToken,
  });
}

/** 리뷰 목록 (최신순) */
export function getShopReviews(shopId: number, params: { cursor?: number; size?: number }) {
  return apiGet<ShopReviewListResponse>(`/api/v1/shops/${shopId}/reviews`, params);
}

/** 리뷰 요약 (전체 수 / 평균 / 점수별 수) */
export function getShopReviewSummary(shopId: number) {
  return apiGet<ShopReviewSummary>(`/api/v1/shops/${shopId}/reviews/summary`);
}

/** 샵 정보 수정 */
export function updateShop(accessToken: string, shopId: number, body: ShopUpdateRequest) {
  return apiRequest<ShopUpdateResponse>(`/api/v1/shops/${shopId}`, {
    method: "PATCH",
    accessToken,
    body,
  });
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

/** 내 샵 디자인 조회 */
export function getShopDesigns(accessToken: string, shopId: number) {
  return apiGet<ShopDesignResponse[]>(
    `/api/v1/shops/${shopId}/designs/manage`,
    undefined,
    accessToken,
  );
}

/** 디자인 추가 (AI 분류 결과 포함) */
export function createShopDesign(
  accessToken: string,
  shopId: number,
  body: ShopDesignRegistrationRequest,
) {
  return apiRequest<ShopDesignRegistrationResponse>(`/api/v1/shops/${shopId}/designs`, {
    method: "POST",
    accessToken,
    body,
  });
}

export function deleteShopDesign(accessToken: string, shopId: number, designId: number) {
  return apiRequest<void>(`/api/v1/shops/${shopId}/designs/${designId}`, {
    method: "DELETE",
    accessToken,
  });
}

export function updateShopDesignOrder(accessToken: string, shopId: number, designIds: number[]) {
  return apiRequest<void>(`/api/v1/shops/${shopId}/designs/order`, {
    method: "PUT",
    accessToken,
    body: { designIds },
  });
}
