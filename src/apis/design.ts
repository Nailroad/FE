import { apiGet } from "@/apis/client";
import type {
  DesignDetailResponse,
  DesignFilterListResponse,
  DesignListResponse,
} from "@/types/design";

/** 같은 필터 안에서는 OR, 서로 다른 필터끼리는 AND */
export type DesignListParams = {
  keyword?: string;
  style?: string[];
  shape?: string[];
  color?: string[];
  hashtag?: string[];
  cursor?: number;
  size?: number;
};

export function getDesigns(params: DesignListParams) {
  return apiGet<DesignListResponse>("/api/v1/designs", params);
}

export function getDesignDetail(designId: number) {
  return apiGet<DesignDetailResponse>(`/api/v1/designs/${designId}`);
}

export function getDesignFilters() {
  return apiGet<DesignFilterListResponse>("/api/v1/designs/filters");
}
