/**
 * 사장님 매칭 탭 목데이터 (견적 / 예약)
 * TODO: API 연결 후 삭제
 */

import type { StaticImageData } from "next/image";

import firstNail from "@/mocks/matching/nail-1.png";
import secondNail from "@/mocks/matching/nail-2.png";
import thirdNail from "@/mocks/matching/nail-3.png";

/* ───────────── 견적 ───────────── */

export const OWNER_QUOTE_FILTERS = [
  { value: "all", label: "견적 요청" },
  { value: "waiting", label: "응답 대기" },
  { value: "answered", label: "응답 완료" },
  { value: "closed", label: "만료/거절" },
] as const;

export type OwnerQuoteFilter = (typeof OWNER_QUOTE_FILTERS)[number]["value"];
export type OwnerQuoteStatus = "waiting" | "answered" | "expired" | "rejected";

export const OWNER_QUOTE_STATUS_LABEL: Record<OwnerQuoteStatus, string> = {
  waiting: "응답 대기",
  answered: "응답 완료",
  expired: "만료",
  rejected: "거절",
};

export function ownerQuoteFilterFor(status: OwnerQuoteStatus): OwnerQuoteFilter {
  return status === "expired" || status === "rejected" ? "closed" : status;
}

/** 날짜별 예약 가능 시간 (시간 무관 / 시간 지정 + 가능 디자이너) */
export type OwnerSchedule = {
  date: string;
  time: "any" | "custom";
  hours: number[];
  designer: string | null;
};

export type OwnerQuoteResponse = {
  price: number;
  /** 분 단위 */
  duration: number;
  schedules: OwnerSchedule[];
};

export type OwnerQuote = {
  id: string;
  status: OwnerQuoteStatus;
  customer: string;
  image: StaticImageData;
  /** 고객이 고른 희망 날짜 */
  dates: string[];
  extension: string;
  removal: string;
  note: string;
  requestedAgo: string;
  response?: OwnerQuoteResponse;
};

const NOTE =
  "사진처럼 여리여리하고 투명한 핑크 시럽네일로 부탁드려요! 광택감은 살려주시고, 리본 파츠도 사진과 비슷한 위치에 넣어주세요. 너무 두껍지 않고 자연스럽게 완성되면 좋겠습니다.";
const DATES = ["11월 7일 (토)", "11월 8일 (일)", "11월 9일 (월)"];

const baseQuote = {
  customer: "김** 고객",
  dates: DATES,
  extension: "아니요",
  removal: "타샵 제거",
  note: NOTE,
  requestedAgo: "10분전",
};

export const OWNER_DESIGNERS = ["서연", "민지", "수연"];

export const mockOwnerQuotes: OwnerQuote[] = [
  { ...baseQuote, id: "q-1", status: "waiting", image: firstNail },
  { ...baseQuote, id: "q-2", status: "waiting", image: firstNail },
  { ...baseQuote, id: "q-3", status: "waiting", image: secondNail },
  {
    ...baseQuote,
    id: "q-4",
    status: "answered",
    image: thirdNail,
    response: {
      price: 68000,
      duration: 90,
      schedules: [
        { date: DATES[0], time: "any", hours: [], designer: "서연" },
        { date: DATES[1], time: "custom", hours: [12, 13, 14], designer: "민지" },
      ],
    },
  },
  { ...baseQuote, id: "q-5", status: "expired", image: secondNail },
  { ...baseQuote, id: "q-6", status: "rejected", image: thirdNail },
];

/** 희망 날짜 목록 → "11월 7일, 11월 8일" (요일 제외) */
export function shortDates(dates: string[]) {
  return dates.map((date) => date.replace(/\s*\(.\)$/, "")).join(", ");
}

/* ───────────── 예약 ───────────── */

export type OwnerReservationStatus = "approval" | "deposit" | "paid" | "confirmed" | "cancelled";

export const OWNER_RESERVATION_FILTERS = [
  { value: "all", label: "전체" },
  { value: "approval", label: "승인 대기" },
  { value: "deposit", label: "입금 대기" },
  { value: "confirmed", label: "예약 확정" },
  { value: "cancelled", label: "예약 취소" },
] as const;

export type OwnerReservationFilter = (typeof OWNER_RESERVATION_FILTERS)[number]["value"];

export function ownerReservationFilterFor(
  status: OwnerReservationStatus,
): Exclude<OwnerReservationFilter, "all"> {
  return status === "paid" ? "deposit" : status;
}

export type OwnerReservation = {
  id: string;
  status: OwnerReservationStatus;
  customer: string;
  maskedCustomer: string;
  image: StaticImageData;
  extension: string;
  removal: string;
  /** 목록 카드용 시술 일시 */
  visitAt: string;
  date: string;
  time: string;
  designer: string;
  price: number;
  duration: number;
  finalPrice: number;
  note: string;
  /** 입금 대기: 입금 마감까지 남은 초 */
  depositSecondsLeft?: number;
};

const baseReservation = {
  maskedCustomer: "김** 고객",
  image: firstNail,
  extension: "아니요",
  removal: "타샵 제거",
  visitAt: "11월 7일(일) 15:00시",
  date: "11월 8일 (일)",
  time: "12:00",
  designer: "수연",
  price: 68000,
  duration: 90,
  finalPrice: 67000,
  note: NOTE,
};

export const mockOwnerReservations: OwnerReservation[] = [
  { ...baseReservation, id: "r-1", status: "approval", customer: "김지우 고객" },
  {
    ...baseReservation,
    id: "r-2",
    status: "deposit",
    customer: "이지우 고객",
    depositSecondsLeft: 4 * 3600 + 28 * 60 + 17,
  },
  { ...baseReservation, id: "r-3", status: "paid", customer: "이지우 고객" },
  { ...baseReservation, id: "r-4", status: "confirmed", customer: "박지우 고객" },
  { ...baseReservation, id: "r-5", status: "cancelled", customer: "최지우 고객" },
];

/* ───────────── 공통 포맷 ───────────── */

const wonFormatter = new Intl.NumberFormat("ko-KR");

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

/** 선택한 시간 칸 [12, 13, 14] → "12:00~15:00" */
export function formatHours(hours: number[]) {
  if (!hours.length) return "";
  const pad = (hour: number) => `${String(hour).padStart(2, "0")}:00`;
  return `${pad(Math.min(...hours))}~${pad(Math.max(...hours) + 1)}`;
}
