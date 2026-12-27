import type {
  EstimateCandidateResponse,
  EstimateCreateRequest,
  EstimateCreateResponse,
  EstimateDetail,
  EstimateFilter,
  EstimatePage,
  EstimateRadiusKm,
} from "@/types/estimate";

import { apiGet, apiRequest } from "./client";

export function createEstimate(accessToken: string, body: EstimateCreateRequest) {
  return apiRequest<EstimateCreateResponse>("/api/v1/estimates", {
    method: "POST",
    accessToken,
    body,
  });
}

export function getEstimateCandidateShops(
  accessToken: string,
  params: { latitude: number; longitude: number; radiusKm: EstimateRadiusKm },
) {
  return apiGet<EstimateCandidateResponse>(
    "/api/v1/estimates/candidate-shops",
    params,
    accessToken,
  );
}

export function getEstimates(accessToken: string, status: EstimateFilter, cursor?: number) {
  return apiGet<EstimatePage>("/api/v1/estimates", { status, cursor }, accessToken);
}

export function getEstimate(accessToken: string, estimateId: number) {
  return apiGet<EstimateDetail>(`/api/v1/estimates/${estimateId}`, undefined, accessToken);
}
