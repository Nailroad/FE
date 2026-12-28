import type {
  EstimateAnswer,
  EstimateFilter,
  EstimateStatus,
  ProposalSchedule,
} from "@/types/estimate";

export const QUOTE_FILTERS = [
  { value: "requested", label: "견적 요청", apiStatus: "REQUESTED" },
  { value: "received", label: "견적 도착", apiStatus: "ARRIVED" },
  { value: "closed", label: "만료/거절", apiStatus: "CLOSED" },
  { value: "reserved", label: "예약 확정", apiStatus: "RESERVED" },
] as const satisfies readonly { value: string; label: string; apiStatus: EstimateFilter }[];

export type QuoteFilter = (typeof QUOTE_FILTERS)[number];

export const estimateLabels: Record<EstimateStatus, string> = {
  REQUESTED: "견적 요청",
  ARRIVED: "견적 도착",
  RESERVED: "예약 완료",
  DECLINED: "견적 거절",
  EXPIRED: "견적 만료",
};

const answerLabels: Record<EstimateAnswer["status"], string> = {
  PENDING: "답변 대기",
  PROPOSED: "견적 도착",
  DECLINED: "시술 불가",
  EXPIRED: "견적 만료",
  AUTO_CLOSED: "응답 종료",
};

export function answerLabel(answer: EstimateAnswer) {
  if (answer.status === "DECLINED" && answer.declineReason == null) return "예약 거절";
  return answerLabels[answer.status];
}

export function quoteBackHref(status: EstimateStatus) {
  const filter = QUOTE_FILTERS.find(({ apiStatus }) => apiStatus === status)?.value ?? "closed";
  return `/matching?filter=${filter}`;
}

export function reservationStart(schedule: ProposalSchedule, time: string) {
  return `${schedule.date}T${time.length === 5 ? `${time}:00` : time}`;
}

export function matchingId(value: string) {
  const id = Number(value);
  return /^[1-9]\d*$/.test(value) && Number.isSafeInteger(id) ? id : undefined;
}
