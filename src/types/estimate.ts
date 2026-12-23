import type { RemovalType } from "./reservation";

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
