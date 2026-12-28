import { apiGet, apiRequest } from "@/apis/client";
import type {
  DesignDetailResponse,
  DesignFilterListResponse,
  DesignListResponse,
  DesignRecommendationResponse,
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

export function getDesigns(params: DesignListParams, accessToken?: string) {
  return apiGet<DesignListResponse>("/api/v1/designs", params, accessToken);
}

export function getDesignRecommendations(accessToken: string, cursor?: string, size = 20) {
  return apiGet<DesignRecommendationResponse>(
    "/api/v1/designs/recommendations",
    { cursor, size },
    accessToken,
  );
}

export function getDesignDetail(designId: number, accessToken?: string) {
  return apiGet<DesignDetailResponse>(`/api/v1/designs/${designId}`, undefined, accessToken);
}

export function getDesignFilters() {
  return apiGet<DesignFilterListResponse>("/api/v1/designs/filters");
}

export function setDesignLike(accessToken: string, designId: number, liked: boolean) {
  return apiRequest<void>(`/api/v1/designs/${designId}/like`, {
    method: liked ? "PUT" : "DELETE",
    accessToken,
  });
}
