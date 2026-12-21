/** 샵 / 디자이너 API 요청 · 응답 타입 (스웨거 기준) */

export type ShopApprovalStatus = "PENDING" | "NEEDS_REVISION" | "APPROVED" | "REJECTED";

export type ShopStatus = "OPERATING" | "PAUSED";

export type ShopFacilityCode =
  | "PARKING_AVAILABLE"
  | "WIFI"
  | "CARD_PAYMENT"
  | "RESTROOM"
  | "PET_FRIENDLY"
  | "WHEELCHAIR_ACCESSIBLE";

export type DayOfWeek = "MONDAY" | "TUESDAY" | "WEDNESDAY" | "THURSDAY" | "FRIDAY" | "SATURDAY" | "SUNDAY";

/** 요일별 영업시간 (시간은 "HH:mm:ss") */
export type DayHours = { closed: boolean; opensAt?: string; closesAt?: string };

export type ShopEventDto = {
  name: string;
  discountType: "PERCENT" | "AMOUNT";
  discountValue: number;
  description?: string;
};

export type ShopPriceDto = { shopPriceId?: number; serviceName: string; servicePrice: number };

/** POST /shops (온보딩 샵 신청) */
export type ShopRegistrationRequest = {
  shopName: string;
  shop_owner_phone: string;
  shopPhone: string;
  shopAddress: string;
  detailAddress?: string;
};

export type ShopRegistrationResponse = { shopId: number; approvalStatus: ShopApprovalStatus };

/** PATCH /shops/{shopId} - 보낸 칸만 바뀜 (events / prices는 통째로 교체) */
export type ShopUpdateRequest = {
  shopPhone?: string;
  businessHours?: Partial<Record<DayOfWeek, DayHours>>;
  status?: ShopStatus;
  facilities?: ShopFacilityCode[];
  imageKeys?: string[];
  introduction?: string;
  events?: ShopEventDto[];
  prices?: Omit<ShopPriceDto, "shopPriceId">[];
};

export type ShopUpdateResponse = Required<Omit<ShopUpdateRequest, "prices">> & {
  shopId: number;
  prices: ShopPriceDto[];
};

/** GET /shops/{shopId} */
export type ShopDetailResponse = {
  shopId: number;
  shopName: string;
  shopPhone: string;
  shopAddress: string;
  detailAddress: string | null;
  latitude: number;
  longitude: number;
  location: string;
  status: ShopStatus;
  businessHours: Partial<Record<DayOfWeek, DayHours>>;
  facilities: ShopFacilityCode[];
  imageUrls: string[];
  introduction: string | null;
  events: ShopEventDto[];
  prices: ShopPriceDto[];
  averageRating: number;
  reviewCount: number;
  isLiked: boolean;
};

/** GET /shops 정렬 */
export type ShopSort = "DISTANCE" | "LATEST" | "RATING" | "REVIEW_COUNT";

/** GET /shops 목록 한 칸 + 찜 수 (TODO: API에 찜 수 없음) */
export type ShopListItem = {
  shopId: number;
  shopName: string;
  shopAddress: string;
  latitude: number;
  longitude: number;
  status: ShopStatus;
  imageUrls: string[];
  averageRating: number;
  reviewCount: number;
  isLiked: boolean;
  likeCount: number;
};

/* ───────────── 샵 상세 화면용 (API에 아직 없는 값 포함) ───────────── */

export type ShopReview = {
  id: number;
  nickname: string;
  /** 1 ~ 5 */
  rating: number;
  imageUrls: string[];
  content: string;
};

/**
 * 샵 상세 화면 데이터 = 샵 상세 조회 응답 + 아직 API에 없는 값
 * TODO: 찜 수 / 가까운 역 / 디자인 / 디자이너 / 리뷰 API 나오면 교체
 */
export type ShopDetail = ShopDetailResponse & {
  likeCount: number;
  stations: { line: string; name: string; distance: number }[];
  designs: { id: number; imageUrl: string; width: number; height: number; bookmarked: boolean }[];
  designers: DesignerResponse[];
  reviews: ShopReview[];
  /** 5점 ~ 1점 순서로 리뷰 개수 */
  ratingCounts: [number, number, number, number, number];
};

/** 디자이너 추가 / 수정 요청 (수정은 보낸 칸만 바뀜) */
export type DesignerRequest = {
  name: string;
  profileImageKey?: string;
  description?: string;
  specialties?: string[];
};

export type DesignerResponse = {
  designerId: number;
  name: string;
  profileImageUrl: string | null;
  description: string | null;
  specialties: string[];
};
