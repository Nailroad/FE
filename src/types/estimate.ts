import type { RemovalType } from "./reservation";
import type { DayHours, DayOfWeek } from "./shop";

export type EstimateRadiusKm = 0.5 | 1 | 1.5;
export type EstimateRemovalItem = "GEL" | "EXTENSION";

export type EstimateCandidateShop = {
  shopId: number;
  shopName: string;
  shopAddress: string;
  latitude: number;
  longitude: number;
  distanceKm: number;
  imageUrls: string[];
  businessHours: Partial<Record<DayOfWeek, DayHours>>;
  requestable: boolean;
  /** TODO: 백엔드 응답에 추가 요청 중 (없으면 지도 말풍선에 '-') */
  averageRating?: number | null;
};
export type EstimateCandidateResponse = { shops: EstimateCandidateShop[] };
export type EstimatePreferredSlot = { date: string } & (
  { timeType: "ANY" } | { timeType: "RANGE"; startTime: string; endTime: string }
);
export type EstimateRequestFields = {
  extensionRequired: boolean;
  extensionCount?: number;
  removalType: RemovalType;
  removalItems?: EstimateRemovalItem[];
  customerRequest?: string;
  preferredSlots: EstimatePreferredSlot[];
} & (
  | { requestType: "SINGLE"; shopId: number }
  | {
      requestType: "REGION";
      shopIds: number[];
      latitude: number;
      longitude: number;
      selectedLocation: string;
      radiusKm: EstimateRadiusKm;
    }
);
export type EstimateCreateRequest = EstimateRequestFields &
  ({ designId: number; imageKey?: never } | { imageKey: string; designId?: never });
export type EstimateCreateResponse = {
  estimateId: number;
  expiresAt: string;
  requestedShopCount: number;
};

export type EstimateFilter = "REQUESTED" | "ARRIVED" | "CLOSED" | "RESERVED";
export type EstimateStatus = "RESERVED" | "ARRIVED" | "REQUESTED" | "DECLINED" | "EXPIRED";

type EstimateSummary = {
  estimateId: number;
  status: EstimateStatus;
  imageUrl: string | null;
  requestType: "SINGLE" | "REGION";
  location: string | null;
  radiusKm: number | null;
  shopName: string | null;
};

export type EstimatePage = {
  items: (EstimateSummary & { preferredDates: string[] })[];
  nextCursor: number | null;
};

export type ProposalSchedule = {
  estimateScheduleId: number;
  date: string;
  designerName: string | null;
  startTimes: string[];
};

export type EstimateAnswer = {
  estimateResponseId: number;
  shopId: number;
  shopName: string;
  shopImageUrl: string | null;
  status: "PENDING" | "PROPOSED" | "DECLINED" | "EXPIRED" | "AUTO_CLOSED";
  expiresAt: string | null;
  declineReason: string | null;
  proposal: {
    price: number;
    firstVisitPrice?: number | null;
    durationMinutes: number;
    shopNote: string | null;
    schedules: ProposalSchedule[];
  } | null;
};

export type EstimateDetail = EstimateSummary & {
  extensionRequired: boolean;
  extensionCount?: number | null;
  removalType: RemovalType;
  customerRequest: string | null;
  preferredSlots: EstimatePreferredSlot[];
  answers: EstimateAnswer[];
};
