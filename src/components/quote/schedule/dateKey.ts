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

const subscribe = () => () => {};

/** 오늘 날짜. 서버(미리 그린 화면)에서는 null → 빌드 날짜가 박히지 않게 */
export function useToday() {
  return useSyncExternalStore(
    subscribe,
    () => toDateKey(new Date()),
    () => null,
  );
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
