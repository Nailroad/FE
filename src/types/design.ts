/** 디자인(네일 사진) 한 개 */
export type Design = {
  id: number;
  imageUrl: string;
  name?: string | null;
  /** 원본 사진 가로 크기 (비율 계산용) */
  width: number;
  /** 원본 사진 세로 크기 (비율 계산용) */
  height: number;
  bookmarked: boolean;
};

export type DesignFilterItem = { code: string; label: string };

export type DesignFilterListResponse = {
  styles: DesignFilterItem[];
  shapes: DesignFilterItem[];
  colors: DesignFilterItem[];
  hashtagGroups: { group: string; label: string; items: DesignFilterItem[] }[];
};

/** 디자인 목록 아이템 */
export type DesignListItem = {
  designId: number;
  shopId: number;
  name: string | null;
  designImageUrl: string;
  image_width: number;
  image_height: number;
  styles: DesignFilterItem[];
  shapes: DesignFilterItem[];
  colors: DesignFilterItem[];
  isLiked: boolean;
};

/** 디자인 목록 응답 (커서 방식) */
export type DesignListResponse = {
  items: DesignListItem[];
  size: number;
  hasNext: boolean;
  nextCursor: number | null;
  totalCount: number;
};

export type DesignRecommendationResponse = Omit<DesignListResponse, "nextCursor" | "totalCount"> & {
  nextCursor: string | null;
};

/** GET /api/v1/designs/{designId} */
export type DesignDetailResponse = DesignListItem & {
  shopName: string;
  shopAddress: string | null;
  hashtags: DesignFilterItem[];
  likeCount: number;
};
