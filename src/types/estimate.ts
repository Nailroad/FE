import type { RemovalType } from "./reservation";
import type { ShopListItem } from "./shop";

export type EstimateCandidateShop = ShopListItem & { requestable?: boolean };
export type EstimateCandidateResponse = { shops: EstimateCandidateShop[] };
export type EstimatePreferredSlot = { date: string } & (
  { timeType: "ANY" } | { timeType: "RANGE"; startTime: string; endTime: string }
);
export type EstimateRequestFields = {
  extensionRequired: boolean;
  removalType: RemovalType;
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
      radiusKm: 1 | 3 | 5;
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
    durationMinutes: number;
    shopNote: string | null;
    schedules: ProposalSchedule[];
  } | null;
};

export type EstimateDetail = EstimateSummary & {
  extensionRequired: boolean;
  removalType: RemovalType;
  customerRequest: string | null;
  preferredSlots: { date: string }[];
  answers: EstimateAnswer[];
};
