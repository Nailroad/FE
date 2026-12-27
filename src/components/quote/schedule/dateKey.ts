import { useSyncExternalStore } from "react";

/** 로컬 날짜 → "YYYY-MM-DD" */
export function toDateKey(date: Date) {
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${m}-${d}`;
}

export function fromDateKey(key: string) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function todayInKorea() {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function addDateDays(key: string, days: number) {
  const date = fromDateKey(key);
  date.setDate(date.getDate() + days);
  return toDateKey(date);
}

const subscribe = () => () => {};

/** 오늘 날짜. 서버(미리 그린 화면)에서는 null → 빌드 날짜가 박히지 않게 */
export function useToday() {
  return useSyncExternalStore(subscribe, todayInKorea, () => null);
}

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

/** "YYYY-MM-DD" → "12월 5일 (금)" */
export function formatDateLabel(key: string) {
  const date = fromDateKey(key);
  return `${date.getMonth() + 1}월 ${date.getDate()}일 (${WEEKDAYS[date.getDay()]})`;
}

/** "YYYY-MM-DD" → "12월 5일" */
export function formatMonthDay(key: string) {
  const date = fromDateKey(key);
  return `${date.getMonth() + 1}월 ${date.getDate()}일`;
}
