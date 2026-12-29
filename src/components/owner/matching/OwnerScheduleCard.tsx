/**
 * 예약가능 시간 카드: 고객 희망 날짜별로 시간 무관 / 시간 지정 + 가능 디자이너
 * 피그마: 2차_사장님 → 매칭탭 → 견적 응답 작성 (예약가능 시간)
 * - 시간 막대는 고객 견적 요청의 TimeBar 그대로 사용
 * - 같은 날짜에서 떨어진 시간 칸도 선택할 수 있음
 */

import RadioIcon from "@/components/icons/RadioIcon";
import TimeBar from "@/components/quote/schedule/TimeBar";

import type { OwnerSchedule } from "./ownerMatchingDisplay";

const TIME_OPTIONS = [
  { value: "any", label: "시간 무관" },
  { value: "custom", label: "시간 지정" },
] as const;

export default function OwnerScheduleCard({
  schedule,
  designers,
  availableHours,
  allowAny,
  onChange,
}: {
  schedule: OwnerSchedule;
  designers: { id: number; name: string }[];
  availableHours: readonly number[];
  allowAny: boolean;
  onChange: (values: Partial<OwnerSchedule>) => void;
}) {
  const hours = schedule.hours.filter((hour) => availableHours.includes(hour));
  return (
    <div className="rounded-medium bg-gray-0 p-small2 flex flex-col gap-4 border border-gray-300">
      <div className="flex items-center justify-between">
        <span className="typo-body1-medium text-black">{schedule.label}</span>
        <div className="flex gap-2">
          {TIME_OPTIONS.map(({ value, label }) => {
            const active = schedule.time === value;
            return (
              <button
                key={value}
                type="button"
                aria-pressed={active}
                disabled={value === "any" ? !allowAny : !availableHours.length}
                onClick={() =>
                  onChange(value === "any" ? { time: value, hours: [] } : { time: value })
                }
                className={`rounded-medium typo-body2-semibold border px-3 py-2 text-gray-900 disabled:cursor-not-allowed disabled:opacity-40 ${
                  active ? "border-[#ed5564] bg-[#fff3f5]" : "border-transparent bg-gray-100"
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
                ? hours.filter((cell) => cell !== hour)
                : [...hours, hour].sort((a, b) => a - b),
            })
          }
        />
      )}

      <fieldset className="flex flex-col gap-2">
        <legend className="typo-body2-semibold mb-2 text-gray-900">가능 디자이너</legend>
        <div className="flex flex-wrap gap-3">
          {designers.map((designer) => {
            const active = schedule.designerId === designer.id;
            return (
              <label key={designer.id} className="flex cursor-pointer items-center gap-2">
                <input
                  type="radio"
                  name={`designer-${schedule.date}`}
                  checked={active}
                  onChange={() =>
                    onChange({ designerId: designer.id, designerName: designer.name })
                  }
                  className="sr-only"
                />
                <RadioIcon active={active} />
                <span className="typo-body2-semibold text-gray-900">{designer.name}</span>
              </label>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}
