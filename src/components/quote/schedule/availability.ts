import type { EstimateCandidateShop, EstimatePreferredSlot } from "@/types/estimate";
import type { DayHours, DayOfWeek, ShopDetailResponse } from "@/types/shop";

export type ShopAvailability = Pick<ShopDetailResponse, "shopId" | "shopName" | "businessHours">;

const WEEKDAYS: DayOfWeek[] = [
  "SUNDAY",
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
];

function minuteOfDay(time: string | null | undefined) {
  if (!time || !/^\d{2}:\d{2}(?::\d{2})?$/.test(time)) return NaN;
  const [hour, minute] = time.split(":").map(Number);
  return hour < 24 && minute < 60 ? hour * 60 + minute : NaN;
}

function businessWindow(date: string, businessHours: Partial<Record<DayOfWeek, DayHours>>) {
  const weekday = WEEKDAYS[new Date(`${date}T00:00:00Z`).getUTCDay()];
  const hours = businessHours[weekday];
  if (!hours || hours.closed) return null;
  const start = minuteOfDay(hours.opensAt);
  const end = minuteOfDay(hours.closesAt);
  return Number.isFinite(start) && Number.isFinite(end) && end > start ? { start, end } : null;
}

/** 1시간 전체가 영업시간에 포함되는 구간만 선택할 수 있다. */
export function businessTimeCells(date: string, businessHours: ShopAvailability["businessHours"]) {
  const window = businessWindow(date, businessHours);
  if (!window) return [];
  return Array.from({ length: 23 }, (_, hour) => hour).filter(
    (hour) => hour * 60 >= window.start && (hour + 1) * 60 <= window.end,
  );
}

export function availableTimeCells(date: string, shops: ShopAvailability[]) {
  return [...new Set(shops.flatMap((shop) => businessTimeCells(date, shop.businessHours)))].sort(
    (a, b) => a - b,
  );
}

export function hasOpenShop(date: string, shops: ShopAvailability[]) {
  return shops.some((shop) => isBusinessDayOpen(date, shop.businessHours));
}

export function isBusinessDayOpen(date: string, businessHours: ShopAvailability["businessHours"]) {
  return businessWindow(date, businessHours) !== null;
}

export function selectedCandidateShops(candidates: EstimateCandidateShop[], ids: number[]) {
  const selected = candidates.filter(
    (shop) => shop.requestable === true && ids.includes(shop.shopId),
  );
  return selected.length === ids.length && ids.length > 0 ? selected : null;
}

function overlaps(slot: EstimatePreferredSlot, shop: ShopAvailability) {
  const window = businessWindow(slot.date, shop.businessHours);
  if (!window) return false;
  if (slot.timeType === "ANY") return true;
  return minuteOfDay(slot.startTime) < window.end && minuteOfDay(slot.endTime) > window.start;
}

/** UI와 제출 직전에 같은 기준으로 확인한다. */
export function validateQuoteAvailability(
  slots: EstimatePreferredSlot[],
  shops: ShopAvailability[],
) {
  if (!shops.length) return "요청할 샵의 영업시간을 확인하지 못했어요.";
  for (const slot of slots) {
    if (slot.timeType === "ANY") {
      if (!hasOpenShop(slot.date, shops)) return "영업하지 않는 날짜를 다시 선택해 주세요.";
      continue;
    }
    const allowed = new Set(availableTimeCells(slot.date, shops));
    const start = minuteOfDay(slot.startTime) / 60;
    const end = minuteOfDay(slot.endTime) / 60;
    if (
      !Number.isInteger(start) ||
      !Number.isInteger(end) ||
      end <= start ||
      Array.from({ length: end - start }, (_, index) => start + index).some(
        (hour) => !allowed.has(hour),
      )
    )
      return "영업시간에 포함되는 희망 시간만 선택해 주세요.";
  }

  const uncovered = shops.find((shop) => !slots.some((slot) => overlaps(slot, shop)));
  return uncovered ? `${uncovered.shopName}의 영업시간과 겹치는 일정을 추가해 주세요.` : null;
}

/** 사장님은 고객이 선택한 시간과 본인 샵 영업시간이 겹치는 한 시간 단위만 선택한다. */
export function ownerAvailableTimeCells(
  date: string,
  slots: EstimatePreferredSlot[],
  businessHours: ShopAvailability["businessHours"],
) {
  const open = businessTimeCells(date, businessHours);
  const requested = slots.filter((slot) => slot.date === date);
  if (requested.some((slot) => slot.timeType === "ANY")) return open;
  return open.filter((hour) =>
    requested.some(
      (slot) =>
        slot.timeType === "RANGE" &&
        hour * 60 >= minuteOfDay(slot.startTime) &&
        (hour + 1) * 60 <= minuteOfDay(slot.endTime),
    ),
  );
}

/** 각 응답 구간 안에서 시술을 마칠 수 있어야 한다. */
export function proposalFitsDuration(
  slots: EstimatePreferredSlot[],
  businessHours: ShopAvailability["businessHours"],
  durationMinutes: number,
) {
  return slots.every((slot) => {
    if (slot.timeType === "ANY") {
      const window = businessWindow(slot.date, businessHours);
      return window !== null && window.end - window.start >= durationMinutes;
    }
    return minuteOfDay(slot.endTime) - minuteOfDay(slot.startTime) >= durationMinutes;
  });
}
