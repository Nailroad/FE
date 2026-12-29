/**
 * 사장님 매칭 탭 - 화면용 값 / 필터 / 포맷
 * - API 응답 → 화면 모양으로 변환 (화면 코드는 이 모양만 씀)
 */

import { ApiError } from "@/apis/client";
import { reservationTimestamp } from "@/components/matching/reservationPresentation";
import {
  preferredScheduleLabels,
  preferredSlotsForSchedule,
} from "@/components/quote/schedule/preferredSlots";
import type { EstimatePreferredSlot, EstimateRemovalItem } from "@/types/estimate";
import type {
  EstimateProposalRequest,
  OwnerReservationDetail,
  OwnerReservationFilter as ApiReservationFilter,
  OwnerReservationListItem,
  ShopEstimateDetail,
  ShopEstimateFilter,
  ShopEstimateListItem,
  ShopEstimateProposalSchedule,
  ShopEstimateStatus,
  TimeSlot,
} from "@/types/ownerMatching";
import type { RemovalType, ReservationStatus } from "@/types/reservation";

/* ───────────── 견적 ───────────── */

export const OWNER_QUOTE_FILTERS = [
  { value: "all", label: "견적 요청", api: "ALL" },
  { value: "waiting", label: "응답 대기", api: "PENDING" },
  { value: "answered", label: "응답 완료", api: "PROPOSED" },
  { value: "closed", label: "만료/거절", api: "CLOSED" },
] as const satisfies readonly { value: string; label: string; api: ShopEstimateFilter }[];

export type OwnerQuoteFilter = (typeof OWNER_QUOTE_FILTERS)[number]["value"];
export type OwnerQuoteStatus = "waiting" | "answered" | "expired" | "rejected";

export const OWNER_QUOTE_STATUS_LABEL: Record<OwnerQuoteStatus, string> = {
  waiting: "응답 대기",
  answered: "응답 완료",
  expired: "만료",
  rejected: "거절",
};

const QUOTE_STATUS: Record<ShopEstimateStatus, OwnerQuoteStatus> = {
  PENDING: "waiting",
  PROPOSED: "answered",
  DECLINED: "rejected",
  EXPIRED: "expired",
  AUTO_CLOSED: "expired",
};

/** 날짜별 예약 가능 시간 (시간 무관 / 시간 지정 + 가능 디자이너) */
export type OwnerSchedule = {
  /** "YYYY-MM-DD" */
  date: string;
  /** "11월 7일 (토)" */
  label: string;
  time: "any" | "custom";
  /** 시간 지정: 고른 시간 칸 */
  hours: number[];
  designerId: number | null;
  designerName?: string;
};

export type OwnerQuoteResponse = {
  price: number;
  /** 분 단위 */
  duration: number;
  schedules: OwnerSchedule[];
};

export type OwnerQuoteCard = {
  id: number;
  status: OwnerQuoteStatus;
  customer: string;
  image: string | null;
  dates: string[];
  requestedAgo: string;
};

export type OwnerQuote = OwnerQuoteCard & {
  /** 고객 희망 날짜 ("YYYY-MM-DD") */
  dateValues: string[];
  /** 날짜별 고객 희망 시간대 표시 */
  preferredSchedules: string[];
  preferredSlots: EstimatePreferredSlot[];
  extension: string;
  removal: string;
  note: string;
  response?: OwnerQuoteResponse;
};

/* ───────────── 예약 ───────────── */

export type OwnerReservationStatus = "approval" | "deposit" | "paid" | "confirmed" | "cancelled";

export const OWNER_RESERVATION_FILTERS = [
  { value: "all", label: "전체", api: "ALL" },
  { value: "approval", label: "승인 대기", api: "REQUESTED" },
  { value: "deposit", label: "입금 대기", api: "DEPOSIT_PENDING" },
  { value: "confirmed", label: "예약 확정", api: "CONFIRMED" },
  { value: "cancelled", label: "예약 취소", api: "CANCELLED" },
] as const satisfies readonly { value: string; label: string; api: ApiReservationFilter }[];

export type OwnerReservationFilter = (typeof OWNER_RESERVATION_FILTERS)[number]["value"];

// 변경 요청 · 시술 완료 등 화면이 없는 상태는 가장 가까운 화면으로
const RESERVATION_STATUS: Record<ReservationStatus, OwnerReservationStatus> = {
  REQUESTED: "approval",
  DEPOSIT_PENDING: "deposit",
  DEPOSIT_CONFIRMED: "paid",
  CONFIRMED: "confirmed",
  CHANGE_REQUESTED: "confirmed",
  CHANGED: "confirmed",
  COMPLETED: "confirmed",
  REJECTED: "cancelled",
  CANCELLED: "cancelled",
  CANCELLED_UNPAID: "cancelled",
};

export type OwnerReservationCard = {
  id: number;
  status: OwnerReservationStatus;
  customer: string;
  /** "11월 7일(일) 15:00시" */
  visitAt: string;
};

export type OwnerReservation = OwnerReservationCard & {
  image: string | null;
  extension: string;
  removal: string;
  date: string;
  time: string;
  designer: string;
  price: number;
  duration: number;
  note: string;
  /** 입금 대기 마감 시각 (밀리초) */
  depositDeadline: number | null;
};

/* ───────────── 공통 포맷 ───────────── */

const KST = "Asia/Seoul";
const monthDay = new Intl.DateTimeFormat("ko-KR", { timeZone: KST, month: "long", day: "numeric" });
const weekday = new Intl.DateTimeFormat("ko-KR", { timeZone: KST, weekday: "short" });
const hourMinute = new Intl.DateTimeFormat("ko-KR", {
  timeZone: KST,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
const wonFormatter = new Intl.NumberFormat("ko-KR");

const parseDate = (date: string) => reservationTimestamp(`${date}T00:00:00`);

/** "2026-11-07" → "11월 7일 (토)" */
export function dayLabel(date: string) {
  const time = parseDate(date);
  return Number.isFinite(time) ? `${monthDay.format(time)} (${weekday.format(time)})` : date;
}

/** "11월 7일 (토)" → "11월 7일" */
export const withoutWeekday = (label: string) => label.replace(/\s*\(.\)$/, "");

/** 희망 날짜 목록 → "11월 7일, 11월 8일" */
export function shortDates(dates: string[]) {
  return dates.map(withoutWeekday).join(", ");
}

/** 오늘(한국 시간) "YYYY-MM-DD" */
export function todayKst() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: KST }).format(Date.now());
}

/** 요청 시각 → "10분 전" */
export function timeAgo(value: string, now = Date.now()) {
  const minutes = Math.floor((now - reservationTimestamp(value)) / 60_000);
  if (!Number.isFinite(minutes)) return "";
  if (minutes < 1) return "방금 전";
  if (minutes < 60) return `${minutes}분 전`;
  if (minutes < 60 * 24) return `${Math.floor(minutes / 60)}시간 전`;
  return `${Math.floor(minutes / (60 * 24))}일 전`;
}

export function formatWon(amount: number) {
  return `${wonFormatter.format(amount)}원`;
}

/** 90 → "1시간 30분" */
export function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hours) return `${rest}분`;
  return rest ? `${hours}시간 ${rest}분` : `${hours}시간`;
}

/** 선택한 시간 칸을 연속 구간별로 표시한다. */
export function formatHours(schedule: OwnerSchedule) {
  return preferredSlotsForSchedule(schedule)
    .flatMap((slot) => (slot.timeType === "RANGE" ? [`${slot.startTime}~${slot.endTime}`] : []))
    .join(", ");
}

const REMOVAL_LABEL: Record<RemovalType, string> = {
  NONE: "아니요",
  SAME_SALON: "자샵 제거",
  DIFFERENT_SALON: "타샵 제거",
};
const REMOVAL_ITEM_LABEL: Record<EstimateRemovalItem, string> = { GEL: "젤", EXTENSION: "연장" };

const extensionLabel = (required: boolean, count: number | null) =>
  required ? (count ? `${count}개` : "필요") : "아니요";

const removalLabel = (type: RemovalType, items: EstimateRemovalItem[] | null) => {
  const label = REMOVAL_LABEL[type] ?? "정보 없음";
  return type !== "NONE" && items?.length
    ? `${label} (${items.map((item) => REMOVAL_ITEM_LABEL[item]).join(", ")})`
    : label;
};

const customerLabel = (name: string) => `${name} 고객`;

/** "13:00:00" ~ "16:00:00" → [13, 14, 15] */
function slotHours(slot: TimeSlot) {
  if (slot.timeType !== "RANGE") return [];
  const start = Number(slot.startTime.slice(0, 2));
  const end = Number(slot.endTime.slice(0, 2));
  return Array.from({ length: Math.max(0, end - start) }, (_, i) => start + i);
}

/** 같은 날짜는 디자이너 한 명과 여러 시간 구간을 함께 표시한다. */
function proposalSchedulesByDate(schedules: ShopEstimateProposalSchedule[]): OwnerSchedule[] {
  const byDate = new Map<string, OwnerSchedule>();
  for (const schedule of schedules) {
    const existing = byDate.get(schedule.date);
    if (existing) {
      existing.hours = [...new Set([...existing.hours, ...slotHours(schedule)])].sort(
        (a, b) => a - b,
      );
      continue;
    }
    byDate.set(schedule.date, {
      date: schedule.date,
      label: dayLabel(schedule.date),
      time: schedule.timeType === "RANGE" ? "custom" : "any",
      hours: slotHours(schedule),
      designerId: schedule.designerId,
      designerName: schedule.designerName ?? undefined,
    });
  }
  return [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
}

/* ───────────── API → 화면 ───────────── */

export function toQuoteCard(item: ShopEstimateListItem): OwnerQuoteCard {
  return {
    id: item.estimateResponseId,
    status: QUOTE_STATUS[item.status] ?? "expired",
    customer: customerLabel(item.customerName),
    image: item.imageUrl,
    dates: (item.preferredDates ?? []).map(dayLabel),
    requestedAgo: timeAgo(item.requestedAt),
  };
}

export function toQuote(detail: ShopEstimateDetail): OwnerQuote {
  const preferredSlots = detail.preferredSlots ?? [];
  const dateValues = [...new Set(preferredSlots.map(({ date }) => date))].sort();
  const { proposal } = detail;

  return {
    id: detail.estimateResponseId,
    status: QUOTE_STATUS[detail.status] ?? "expired",
    customer: customerLabel(detail.customerName),
    image: detail.imageUrl,
    dates: dateValues.map(dayLabel),
    dateValues,
    preferredSchedules: preferredScheduleLabels(preferredSlots),
    preferredSlots,
    requestedAgo: timeAgo(detail.requestedAt),
    extension: extensionLabel(detail.extensionRequired, detail.extensionCount),
    removal: removalLabel(detail.removalType, detail.removalItems),
    note: detail.customerRequest?.trim() || "없음",
    response: proposal
      ? {
          price: proposal.price,
          duration: proposal.durationMinutes,
          schedules: proposalSchedulesByDate(proposal.schedules),
        }
      : undefined,
  };
}

/** 화면 입력 → 견적 전달 요청 (연속된 시간만 구간으로 묶는다.) */
export function toProposalRequest(response: OwnerQuoteResponse): EstimateProposalRequest {
  return {
    price: response.price,
    durationMinutes: response.duration,
    schedules: response.schedules.flatMap((schedule) =>
      preferredSlotsForSchedule(schedule).map((slot) => ({
        ...slot,
        designerId: schedule.designerId!,
      })),
    ),
  };
}

export function proposalErrorMessage(error: Error | null) {
  if (error instanceof ApiError) {
    switch (error.code) {
      case "ESTIMATE_OVERLAPPING_SLOT400":
      case "ESTIMATE_OVERLAPPING_SLOT":
        return "같은 날짜에 겹치는 시간 없이 선택해 주세요. 시간 무관과 시간 지정은 함께 선택할 수 없어요.";
      case "ESTIMATE_SCHEDULE_TOO_SHORT400":
      case "ESTIMATE_SCHEDULE_TOO_SHORT":
        return "각 예약 가능 시간은 예상 소요 시간 이상이어야 해요.";
    }
  }
  return error?.message;
}

function visitParts(startsAt: string) {
  const time = reservationTimestamp(startsAt);
  if (!Number.isFinite(time)) return { day: "일정 미정", weekday: "", time: "" };
  return {
    day: monthDay.format(time),
    weekday: weekday.format(time),
    time: hourMinute.format(time),
  };
}

export function toReservationCard(item: OwnerReservationListItem): OwnerReservationCard {
  const visit = visitParts(item.startsAt);
  return {
    id: item.reservationId,
    status: RESERVATION_STATUS[item.status] ?? "confirmed",
    customer: customerLabel(item.customerName),
    visitAt: visit.time ? `${visit.day}(${visit.weekday}) ${visit.time}시` : visit.day,
  };
}

export function toReservation(detail: OwnerReservationDetail): OwnerReservation {
  const visit = visitParts(detail.startsAt);
  const deadline = detail.depositDueAt ? reservationTimestamp(detail.depositDueAt) : NaN;
  return {
    ...toReservationCard({ ...detail, updatedAt: "" }),
    image: detail.imageUrl,
    extension: extensionLabel(detail.extensionRequired, detail.extensionCount),
    removal: removalLabel(detail.removalType, detail.removalItems),
    date: visit.weekday ? `${visit.day} (${visit.weekday})` : visit.day,
    time: visit.time,
    designer: detail.designerName ?? "-",
    price: detail.price,
    duration: detail.durationMinutes,
    note: detail.customerRequest?.trim() || "없음",
    depositDeadline:
      detail.status === "DEPOSIT_PENDING" && Number.isFinite(deadline) ? deadline : null,
  };
}
