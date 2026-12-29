import { displayDay } from "@/components/matching/reservationPresentation";
import type { QuoteSchedule } from "@/components/quote/QuoteProvider";
import type { EstimatePreferredSlot } from "@/types/estimate";

const formatHour = (hour: number) => `${String(hour).padStart(2, "0")}:00`;

/** 같은 날짜에서 연속된 시간만 묶어 각각의 요청 구간으로 변환한다. */
export function preferredSlotsForSchedule(schedule: QuoteSchedule): EstimatePreferredSlot[] {
  const { date, time } = schedule;
  if (time === "any") return [{ date, timeType: "ANY" }];

  const hours = [...(schedule.hours ?? [])].sort((a, b) => a - b);
  if (time !== "custom" || hours.length === 0) return [];

  const slots: EstimatePreferredSlot[] = [];
  let start = hours[0];
  let end = start + 1;

  for (const hour of hours.slice(1)) {
    if (hour === end) {
      end += 1;
      continue;
    }
    slots.push({ date, timeType: "RANGE", startTime: formatHour(start), endTime: formatHour(end) });
    start = hour;
    end = hour + 1;
  }
  slots.push({ date, timeType: "RANGE", startTime: formatHour(start), endTime: formatHour(end) });
  return slots;
}

/** 고객·사장님 화면 공통 표시. 같은 날짜의 구간은 순서대로 나열한다. */
export function preferredScheduleLabels(slots: EstimatePreferredSlot[]): string[] {
  const sorted = [...slots].sort((a, b) => {
    const dateOrder = a.date.localeCompare(b.date);
    if (dateOrder !== 0) return dateOrder;
    const aStart = a.timeType === "RANGE" ? a.startTime : "";
    const bStart = b.timeType === "RANGE" ? b.startTime : "";
    return aStart.localeCompare(bStart);
  });
  const byDate = new Map<string, string[]>();
  for (const slot of sorted) {
    const times = byDate.get(slot.date) ?? [];
    times.push(
      slot.timeType === "ANY"
        ? "시간 무관"
        : `${slot.startTime.slice(0, 5)}~${slot.endTime.slice(0, 5)}`,
    );
    byDate.set(slot.date, times);
  }
  return Array.from(byDate, ([date, times]) => `${displayDay(date)} ${times.join(", ")}`);
}
