"use client";

import { useState } from "react";

import NavArrowBackIcon from "@/components/icons/NavArrowBackIcon";
import { fromDateKey, toDateKey } from "@/components/quote/schedule/dateKey";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

type CalendarProps = {
  /** "YYYY-MM-DD" */
  minDate: string;
  maxDate: string;
  selected: readonly string[];
  isDateDisabled?: (date: string) => boolean;
  onSelect: (date: string) => void;
};

export default function Calendar({
  minDate,
  maxDate,
  selected,
  isDateDisabled,
  onSelect,
}: CalendarProps) {
  const min = fromDateKey(minDate);
  const max = fromDateKey(maxDate);
  const [month, setMonth] = useState(() => new Date(min.getFullYear(), min.getMonth(), 1));

  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const canPrev = month > new Date(min.getFullYear(), min.getMonth(), 1);
  const canNext = month < new Date(max.getFullYear(), max.getMonth(), 1);

  const firstWeekday = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const cells = [
    ...Array<null>(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => toDateKey(new Date(year, monthIndex, i + 1))),
  ];

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between px-[99px] pt-[9px] pb-2.5">
        <button
          type="button"
          aria-label="이전 달"
          disabled={!canPrev}
          onClick={() => setMonth(new Date(year, monthIndex - 1, 1))}
          className="cursor-pointer text-gray-900 disabled:cursor-default disabled:text-gray-300"
        >
          <NavArrowBackIcon />
        </button>
        <h2 className="typo-heading2-bold whitespace-nowrap text-gray-900">
          {year}년 {monthIndex + 1}월
        </h2>
        <button
          type="button"
          aria-label="다음 달"
          disabled={!canNext}
          onClick={() => setMonth(new Date(year, monthIndex + 1, 1))}
          className="cursor-pointer text-gray-900 disabled:cursor-default disabled:text-gray-300"
        >
          <NavArrowBackIcon className="rotate-180" />
        </button>
      </div>

      <div className="grid grid-cols-7 justify-items-center">
        {WEEKDAYS.map((day) => (
          <span
            key={day}
            className="typo-body2-medium flex h-10 w-[49px] items-center justify-center py-2.5 text-gray-900"
          >
            {day}
          </span>
        ))}

        {cells.map((key, i) => {
          if (!key) return <span key={`empty-${i}`} className="w-[49px]" />;
          const active = selected.includes(key);
          const disabled = !active && (key < minDate || key > maxDate || isDateDisabled?.(key));
          return (
            <button
              key={key}
              type="button"
              disabled={disabled}
              aria-pressed={active}
              onClick={() => onSelect(key)}
              className={`typo-body2-medium relative flex w-[49px] cursor-pointer items-center justify-center p-2.5 disabled:cursor-default ${
                disabled ? "text-gray-500" : active ? "text-white" : "text-gray-900"
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute top-1/2 left-1/2 size-9 -translate-1/2 rounded-full bg-[#ed5564]"
                />
              )}
              <span className="relative">{Number(key.slice(-2))}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
