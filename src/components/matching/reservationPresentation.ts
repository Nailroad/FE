import type { RemovalType, ReservationStatus } from "@/types/reservation";

const kst = "Asia/Seoul";
const dayFormatter = new Intl.DateTimeFormat("ko-KR", {
  timeZone: kst,
  month: "long",
  day: "numeric",
});
const yearDayFormatter = new Intl.DateTimeFormat("ko-KR", {
  timeZone: kst,
  year: "numeric",
  month: "long",
  day: "numeric",
});
const timeFormatter = new Intl.DateTimeFormat("ko-KR", {
  timeZone: kst,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export function reservationTimestamp(value: string) {
  // Server date-times without an offset are expressed in Korean local time.
  return Date.parse(/(?:Z|[+-]\d{2}:\d{2})$/i.test(value) ? value : `${value}+09:00`);
}

export function displayDay(value: string) {
  const date = reservationTimestamp(value.length === 10 ? `${value}T00:00:00` : value);
  return Number.isFinite(date) ? dayFormatter.format(date) : "일정 미정";
}

export function displayReservationTime(value: string) {
  const timestamp = reservationTimestamp(value);
  return Number.isFinite(timestamp)
    ? {
        day: dayFormatter.format(timestamp),
        fullDay: yearDayFormatter.format(timestamp),
        time: timeFormatter.format(timestamp),
      }
    : { day: "일정 미정", fullDay: "", time: "" };
}

export const reservationLabels: Record<ReservationStatus, string> = {
  REQUESTED: "예약 대기",
  DEPOSIT_PENDING: "입금 대기",
  DEPOSIT_CONFIRMED: "입금 확인",
  CONFIRMED: "예약 확정",
  REJECTED: "예약 거절",
  CHANGE_REQUESTED: "일정 변경 요청",
  CHANGED: "일정 변경",
  CANCELLED: "예약 취소",
  CANCELLED_UNPAID: "미입금 취소",
  COMPLETED: "시술 완료",
};

export const reservationMessages: Record<ReservationStatus, string> = {
  REQUESTED: "샵에서 예약 요청을 확인하고 있어요.",
  DEPOSIT_PENDING: "기한 내에 예약금을 입금해 주세요.",
  DEPOSIT_CONFIRMED: "입금이 확인됐어요. 샵에서 예약을 확정할 때까지 기다려 주세요.",
  CONFIRMED: "예약한 시간에 샵에 방문해 주세요.",
  REJECTED: "샵에서 예약 요청을 수락하지 않았어요.",
  CHANGE_REQUESTED: "예약 일정 변경을 확인하고 있어요.",
  CHANGED: "변경된 예약 일정을 확인해 주세요.",
  CANCELLED: "예약이 취소됐어요.",
  CANCELLED_UNPAID: "입금 기한이 지나 예약이 취소됐어요.",
  COMPLETED: "시술이 완료됐어요.",
};

export function reservationStep(status: ReservationStatus) {
  if (status === "REQUESTED") return "pending";
  if (status === "DEPOSIT_PENDING" || status === "DEPOSIT_CONFIRMED") return "approved";
  if (status === "CONFIRMED") return "confirmed";
}

export function isPastReservation(status: ReservationStatus) {
  return (
    status === "COMPLETED" ||
    status === "REJECTED" ||
    status === "CANCELLED" ||
    status === "CANCELLED_UNPAID"
  );
}

export function canCancelReservation(
  status: ReservationStatus,
  startsAt: string,
  now = Date.now(),
) {
  return reservationStep(status) !== undefined && reservationTimestamp(startsAt) > now;
}

const removalLabels: Record<RemovalType, string> = {
  NONE: "아니요",
  SAME_SALON: "자샵 제거",
  DIFFERENT_SALON: "타샵 제거",
};

export function reservationDesignRows({
  extensionRequired,
  extensionCount,
  removalType,
  customerRequest,
}: {
  extensionRequired: boolean;
  extensionCount?: number | null;
  removalType: RemovalType;
  customerRequest: string | null;
}) {
  return [
    {
      label: "연장 여부",
      value: extensionRequired
        ? extensionCount
          ? `필요 (${extensionCount}개)`
          : "필요"
        : "아니요",
    },
    { label: "제거 여부", value: removalLabels[removalType] ?? "정보 없음" },
    { label: "참고 사항", value: customerRequest?.trim() || "없음" },
  ];
}
