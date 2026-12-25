import type { EstimateDetail, EstimateFilter, EstimatePage } from "@/types/estimate";

import { apiGet } from "./client";

export function getEstimates(accessToken: string, status: EstimateFilter, cursor?: number) {
  return apiGet<EstimatePage>("/api/v1/estimates", { status, cursor }, accessToken);
}

export function getEstimate(accessToken: string, estimateId: number) {
  return apiGet<EstimateDetail>(`/api/v1/estimates/${estimateId}`, undefined, accessToken);
}
