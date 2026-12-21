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
