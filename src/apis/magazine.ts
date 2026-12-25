import type { MagazineDetail, MagazineListResponse } from "@/types/magazine";

import { apiGet } from "./client";

/** 공개 매거진은 비로그인 상태에서도 조회할 수 있음 */
export function getMagazines(params: { size: number; cursor?: number }) {
  return apiGet<MagazineListResponse>("/api/v1/magazines", params);
}

export function getMagazine(magazineId: number) {
  return apiGet<MagazineDetail>(`/api/v1/magazines/${magazineId}`);
}
