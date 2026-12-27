/** 사장님 매칭 탭 - 견적 / 예약 API 요청 · 응답 타입 (스웨거 기준) */

import type { EstimateRemovalItem } from "./estimate";
import type { RemovalType, ReservationStatus } from "./reservation";

/* ───────────── 견적 ───────────── */

/** 목록 필터: 전체 / 응답 대기 / 응답 완료 / 만료·거절 */
export type ShopEstimateFilter = "ALL" | "PENDING" | "PROPOSED" | "CLOSED";

export type ShopEstimateStatus = "PENDING" | "PROPOSED" | "DECLINED" | "EXPIRED" | "AUTO_CLOSED";

export type ShopEstimateListItem = {
  /** 이 샵이 받은 견적 응답 ID (상세 · 견적 전달에 사용) */
  estimateResponseId: number;
  estimateId: number;
  status: ShopEstimateStatus;
  customerName: string;
  imageUrl: string | null;
  /** 희망 날짜 "YYYY-MM-DD" (오름차순) */
  preferredDates: string[];
  requestedAt: string;
};

export type ShopEstimatePage = {
  items: ShopEstimateListItem[];
  hasNext: boolean;
  nextCursor: number | null;
};

/** 시간: "HH:mm:ss" */
export type TimeSlot = { date: string } & (
  | { timeType: "ANY"; startTime?: string | null; endTime?: string | null }
  | { timeType: "RANGE"; startTime: string; endTime: string }
);

export type ShopEstimateProposalSchedule = TimeSlot & {
  designerId: number;
  designerName: string | null;
};

export type ShopEstimateDetail = {
  estimateResponseId: number;
  estimateId: number;
  status: ShopEstimateStatus;
  customerName: string;
  imageUrl: string | null;
  requestType: "SINGLE" | "REGION";
  extensionRequired: boolean;
  extensionCount: number | null;
  removalType: RemovalType;
  removalItems: EstimateRemovalItem[];
  customerRequest: string | null;
  preferredSlots: TimeSlot[];
  requestedAt: string;
  expiresAt: string | null;
  declineReason: string | null;
  /** 견적서를 보내기 전이면 null */
  proposal: {
    price: number;
    durationMinutes: number;
    respondedAt: string;
    schedules: ShopEstimateProposalSchedule[];
  } | null;
};

/** 견적 전달 - 날짜마다 하나, ANY면 그날 영업시간 전체 / RANGE면 1시간 단위 구간 */
export type EstimateProposalRequest = {
  price: number;
  /** 10분 단위, 10분 ~ 12시간 */
  durationMinutes: number;
  schedules: ({ date: string; designerId: number } & (
    { timeType: "ANY" } | { timeType: "RANGE"; startTime: string; endTime: string }
  ))[];
};

/* ───────────── 예약 ───────────── */

/** 목록 필터: 전체 / 승인 대기 / 입금 대기 / 예약 확정 / 예약 취소 */
export type OwnerReservationFilter =
  "ALL" | "REQUESTED" | "DEPOSIT_PENDING" | "CONFIRMED" | "CANCELLED";

export type OwnerReservationListItem = {
  reservationId: number;
  status: ReservationStatus;
  customerName: string;
  imageUrl: string | null;
  startsAt: string;
  updatedAt: string;
};

export type OwnerReservationPage = {
  items: OwnerReservationListItem[];
  hasNext: boolean;
  nextCursor: number | null;
  /** 고른 상태의 전체 예약 수 */
  totalCount: number;
};

export type OwnerReservationDetail = {
  reservationId: number;
  status: ReservationStatus;
  customerName: string;
  /** 예약 확정 전이면 null */
  customerPhone: string | null;
  imageUrl: string | null;
  extensionRequired: boolean;
  extensionCount: number | null;
  removalType: RemovalType;
  removalItems: EstimateRemovalItem[];
  startsAt: string;
  designerName: string | null;
  price: number;
  durationMinutes: number;
  customerRequest: string | null;
  depositDueAt: string | null;
  cancelledBy: "CUSTOMER" | "OWNER" | "ADMIN" | "SYSTEM" | null;
  cancelReason: string | null;
};
