import type { StaticImageData } from "next/image";

import { mockTreatments } from "@/mocks/my/treatments";

import firstNail from "./nail-1.png";
import secondNail from "./nail-2.png";
import thirdNail from "./nail-3.png";
import thirdOfferNail from "./offer-nail.png";
import requestImage from "./request-design.png";
import shopThumbnail from "./shop-thumbnail.png";

export { firstNail, requestImage, shopThumbnail };

export const QUOTE_FILTERS = [
  { value: "requested", label: "견적 요청" },
  { value: "received", label: "견적 도착" },
  { value: "closed", label: "만료/거절" },
  { value: "reserved", label: "예약 확정" },
] as const;

export type QuoteFilter = (typeof QUOTE_FILTERS)[number]["value"];
type QuoteStatus = "requested" | "received" | "expired" | "rejected";

export type MatchQuote = {
  id: string;
  status: QuoteStatus;
  image: StaticImageData;
  area: string;
  dates: string;
};

const quoteRows = [
  ["request-1", "requested", firstNail],
  ["request-2", "requested", secondNail],
  ["request-3", "requested", thirdNail],
  ["received", "received", firstNail],
  ["expired", "expired", firstNail],
  ["rejected", "rejected", secondNail],
] as const;

export const mockQuotes: MatchQuote[] = quoteRows.map(([id, status, image]) => ({
  id,
  status,
  image,
  area: status === "requested" ? "서대문구 · 반경 1km" : "서대문구 · 반경 5km",
  dates: "11월 7일, 11월 8일, 11월 9일",
}));

export const quoteStatusDetails = {
  requested: {
    label: "견적 요청",
    title: "견적 요청중",
    description: "요청한 샵에서 견적을 받길 기다리는 중이에요",
  },
  received: {
    label: "견적 도착",
    title: "견적 도착",
    description: "3개의 샵에서 견적이 도착했어요",
  },
  expired: {
    label: "견적 만료",
    title: "견적 만료",
    description: "24시간이 지나 견적이 만료되었어요.",
  },
  rejected: {
    label: "견적 거절",
    title: "견적 거절",
    description: "샵에서 견적 요청을 수락하지 않았어요.",
  },
};

export function quoteFilterFor(status: QuoteStatus): QuoteFilter {
  return status === "expired" || status === "rejected" ? "closed" : status;
}

export const mockOffers = [
  { id: "offer-1", shopId: "1", shop: "손샘물", image: firstNail, price: 60000, duration: 90 },
  { id: "offer-2", shopId: "2", shop: "손샘물", image: secondNail, price: 70000, duration: 90 },
  { id: "offer-3", shopId: "3", shop: "손샘물", image: thirdOfferNail, price: 80000, duration: 90 },
];

export const mockAvailability = [
  { date: "11월 7일 (토)", times: ["11:00", "14:00", "14:30"] },
  { date: "11월 8일 (일)", times: ["12:00", "15:30"] },
  { date: "11월 9일 (월)", times: ["13:00", "16:00"] },
];

export type ReservationStatus = "pending" | "approved" | "confirmed" | "cancelled";

export type MatchReservation = {
  id: string;
  shop: string;
  date: string;
  time: string;
  duration: number;
  price: number;
  status: ReservationStatus;
  cancelledBy?: "shop" | "customer";
  refundRequested?: boolean;
};

const reservationRows = [
  { id: "waiting", status: "pending" },
  { id: "approved", status: "approved" },
  { id: "confirmed", status: "confirmed" },
  { id: "shop-cancelled", status: "cancelled", cancelledBy: "shop" },
  { id: "customer-cancelled", status: "cancelled", cancelledBy: "customer" },
] satisfies Pick<MatchReservation, "id" | "status" | "cancelledBy">[];

export const mockReservations: MatchReservation[] = reservationRows.map(
  ({ id, status, cancelledBy }) => ({
    id,
    status,
    cancelledBy,
    shop: "손샘물",
    date: "11월 7일",
    time: "15:30",
    duration: 75,
    price: 60000,
  }),
);

export const mockPastTreatments = mockTreatments.map(({ id, shopName, address }, index) => ({
  id,
  shop: shopName,
  address,
  year: 2026,
  date: `10월 ${29 - index}일`,
  time: "15:30",
  price: 60000,
  image: requestImage,
  status: "completed" as const,
}));

export const RESERVATION_STEPS = [
  { value: "pending", label: "예약 대기", message: "샵에서 예약 요청을 확인하고 있어요" },
  { value: "approved", label: "예약 승인", message: "기한 내에 예약금을 입금해 주세요" },
  { value: "confirmed", label: "예약 확정", message: "예약한 시간에 샵에 방문해 주세요" },
] as const;

export const designRows = [
  { label: "연장 여부", value: "아니요" },
  { label: "제거 여부", value: "타샵 제거 (연장 제거)" },
  {
    label: "참고 사항",
    value: "사진처럼 여리여리하고 투명한 핑크 시럽네일로 부탁드려요! 광택감은 살려주세요.",
  },
];

export const mockDeposit = {
  bank: "우리은행",
  account: "0000000000000",
  holder: "테스트 예금주",
  amount: 50000,
  countdownSeconds: 4 * 3600 + 28 * 60 + 17,
};

export const mockRefundBanks = [
  "국민은행",
  "신한은행",
  "우리은행",
  "하나은행",
  "NH농협은행",
  "카카오뱅크",
  "토스뱅크",
];
