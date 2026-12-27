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

export type DayOfWeek =
  "MONDAY" | "TUESDAY" | "WEDNESDAY" | "THURSDAY" | "FRIDAY" | "SATURDAY" | "SUNDAY";

/** 요일별 영업시간 (시간은 "HH:mm") */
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
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  shopAddress: string;
  detailAddress?: string;
};

export type ShopRegistrationResponse = { shopId: number; approvalStatus: ShopApprovalStatus };

export type OwnerShopResponse = {
  shopId: number;
  shopName: string;
  approvalStatus: ShopApprovalStatus;
  rejectReason: string | null;
  shopPhone: string;
  shopOwnerPhone: string;
  shopAddress: string;
  detailAddress: string | null;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  completedSteps: number;
  designers: DesignerResponse[];
  images: { imageKey: string; imageUrl: string }[];
};

/** 샵 디자인 관리 */
export type ShopDesignResponse = {
  designId: number;
  name: string | null;
  designImageUrl: string;
  imageWidth: number;
  imageHeight: number;
};

export type ShopDesignRegistrationRequest = {
  name?: string;
  imageKey: string;
  imageWidth: number;
  imageHeight: number;
};

export type ShopDesignRegistrationResponse = ShopDesignResponse & {
  shopId: number;
  styles: { code: string; label: string }[];
  shapes: { code: string; label: string }[];
  colors: { code: string; label: string }[];
  hashtags: { code: string; label: string }[];
};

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
  /** 등록순 */
  designers: DesignerResponse[];
  averageRating: number;
  reviewCount: number;
  isLiked: boolean;
};

/** GET /shops 정렬 */
export type ShopSort = "DISTANCE" | "LATEST" | "RATING" | "REVIEW_COUNT";

/** GET /shops 요청 값 (지도 범위가 있어야 정렬이 적용됨) */
export type ShopListParams = {
  keyword?: string;
  cursor?: number;
  size?: number;
  south?: number;
  north?: number;
  west?: number;
  east?: number;
  sort?: ShopSort;
};

/** GET /shops 목록 한 칸 */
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
};

export type ShopListResponse = {
  items: ShopListItem[];
  size: number;
  hasNext: boolean;
  /** 다음 페이지 cursor (마지막 샵 ID) */
  nextCursor: number | null;
};

/** GET /shops/{shopId}/reviews 한 칸 */
export type ShopReview = {
  reviewId: number;
  /** 익명 닉네임 (같은 회원은 항상 같음) */
  nickname: string;
  /** 1 ~ 5 */
  rating: number;
  content: string;
  imageUrls: string[];
  createdAt: string | null;
};

export type ShopReviewListResponse = {
  items: ShopReview[];
  size: number;
  hasNext: boolean;
  nextCursor: number | null;
};

/** GET /shops/{shopId}/reviews/summary */
export type ShopReviewSummary = {
  totalCount: number;
  averageRating: number;
  /** 5점부터 1점까지 항상 5개 */
  ratingCounts: { rating: number; count: number }[];
};

/**
 * 샵 상세 화면 데이터 = 샵 상세 조회 응답 + 아직 API에 없는 값 (목업)
 * TODO: 샵 디자인 조회 API 연동 후 교체
 */
export type ShopDetail = ShopDetailResponse & {
  designs: { id: number; imageUrl: string; width: number; height: number; bookmarked: boolean }[];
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

export type NearbyStation = {
  id: string;
  name: string;
  line?: string;
  distance: number;
};
