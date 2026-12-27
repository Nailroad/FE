/** 샵 상세 - 영업시간 표시용 계산 */

import type { DayHours, DayOfWeek } from "@/types/shop";

/** 월요일부터 (화면 표시 순서) */
export const DAYS: { value: DayOfWeek; label: string }[] = [
  { value: "MONDAY", label: "월" },
  { value: "TUESDAY", label: "화" },
  { value: "WEDNESDAY", label: "수" },
  { value: "THURSDAY", label: "목" },
  { value: "FRIDAY", label: "금" },
  { value: "SATURDAY", label: "토" },
  { value: "SUNDAY", label: "일" },
];

// Date.getDay()는 일요일이 0
const JS_DAY_ORDER: DayOfWeek[] = [
  "SUNDAY",
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
];

export const todayOfWeek = (date = new Date()) => JS_DAY_ORDER[date.getDay()];

/** "11:00:00" → "11:00" */
const toHourMinute = (time?: string) => time?.slice(0, 5) ?? "";

/** "11:00 ~ 22:00" / "휴무" / 정보 없으면 "-" */
export function formatHours(hours?: DayHours) {
  if (!hours) return "-";
  if (hours.closed) return "휴무";
  return `${toHourMinute(hours.opensAt)} ~ ${toHourMinute(hours.closesAt)}`;
}
