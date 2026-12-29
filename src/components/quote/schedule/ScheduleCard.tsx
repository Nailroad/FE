import type { QuoteSchedule } from "@/components/quote/QuoteProvider";
import { formatDateLabel } from "@/components/quote/schedule/dateKey";
import TimeBar from "@/components/quote/schedule/TimeBar";

const TIME_OPTIONS = [
  { value: "any", label: "시간 무관" },
  { value: "custom", label: "시간 지정" },
] as const;

type ScheduleCardProps = {
  schedule: QuoteSchedule;
  availableHours: readonly number[];
  available: boolean;
  onChange: (values: Partial<QuoteSchedule>) => void;
};

/** 선택 날짜 카드: 시간 무관 / 시간 지정 (지정이면 시간 막대) */
export default function ScheduleCard({
  schedule,
  availableHours,
  available,
  onChange,
}: ScheduleCardProps) {
  const hours = (schedule.hours ?? []).filter((hour) => availableHours.includes(hour));

  return (
    <div className="rounded-medium bg-gray-0 p-small2 gap-large flex w-full flex-col border border-gray-300">
      <div className="flex items-center justify-between self-stretch">
        <span className="typo-body1-medium text-black">{formatDateLabel(schedule.date)}</span>
        <div className="gap-medium flex">
          {TIME_OPTIONS.map(({ value, label }) => {
            const active = schedule.time === value;
            return (
              <button
                key={value}
                type="button"
                aria-pressed={active}
                disabled={value === "any" ? !available : !availableHours.length}
                onClick={() =>
                  onChange(value === "any" ? { time: value, hours: [] } : { time: value })
                }
                className={`rounded-medium typo-body2-medium cursor-pointer border px-2.5 py-1.5 disabled:cursor-not-allowed disabled:opacity-40 ${
                  active
                    ? "border-[#ed5564] bg-[#fff3f5] text-gray-900"
                    : "border-transparent bg-gray-100 text-gray-600"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {schedule.time === "custom" && (
        <TimeBar
          selected={hours}
          availableHours={availableHours}
          onToggle={(hour) =>
            onChange({
              hours: hours.includes(hour)
                ? hours.filter((h) => h !== hour)
                : [...hours, hour].sort((a, b) => a - b),
            })
          }
        />
      )}
    </div>
  );
}
