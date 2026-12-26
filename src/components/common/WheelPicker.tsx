"use client";

/*
 * 휠 피커 - 위아래로 스크롤해서 가운데 칸을 고름 (5칸 보임, 가운데 회색 띠)
 * @example
 * <WheelPicker
 *   columns={[
 *     { label: "시", options: [{ value: 9, label: "오전 9시" }], value: hour, onChange: setHour },
 *     { label: "분", options: [{ value: 30, label: "30분" }], value: minute, onChange: setMinute },
 *   ]}
 * />
 */

import { type UIEvent, useRef } from "react";

export type WheelOption<T> = { value: T; label: string };

export type WheelColumn<T> = {
  /** 스크린리더용 이름 */
  label: string;
  options: readonly WheelOption<T>[];
  value: T;
  onChange: (value: T) => void;
};

const ROW_HEIGHT = 40;

type WheelPickerProps = {
  // 열마다 값 타입이 달라도 되게
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  columns: WheelColumn<any>[];
  disabled?: boolean;
  className?: string;
};

export default function WheelPicker({
  columns,
  disabled = false,
  className = "",
}: WheelPickerProps) {
  return (
    <div
      className={`relative flex justify-center gap-10 ${disabled ? "pointer-events-none opacity-40" : ""} ${className}`}
      aria-disabled={disabled || undefined}
    >
      <span
        aria-hidden="true"
        className="rounded-medium pointer-events-none absolute inset-x-0 top-1/2 h-10 -translate-y-1/2 bg-gray-100"
      />
      {columns.map((column) => (
        <Column key={column.label} {...column} />
      ))}
    </div>
  );
}

function Column<T>({ label, options, value, onChange }: WheelColumn<T>) {
  const index = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );
  // 처음 그릴 때만 현재 값 위치로 스크롤 (그 뒤로는 사용자가 스크롤)
  const initialIndex = useRef<number | null>(index);

  function handleScroll(event: UIEvent<HTMLDivElement>) {
    const next = Math.round(event.currentTarget.scrollTop / ROW_HEIGHT);
    const option = options[Math.min(options.length - 1, Math.max(0, next))];
    if (option && option.value !== value) onChange(option.value);
  }

  return (
    <div
      role="listbox"
      aria-label={label}
      ref={(node) => {
        if (node && initialIndex.current !== null) {
          node.scrollTop = initialIndex.current * ROW_HEIGHT;
          initialIndex.current = null;
        }
      }}
      onScroll={handleScroll}
      className="relative h-[200px] snap-y snap-mandatory [scrollbar-width:none] overflow-y-auto py-20 [&::-webkit-scrollbar]:hidden"
    >
      {options.map((option, i) => {
        const distance = Math.abs(i - index);
        return (
          <button
            key={String(option.value)}
            type="button"
            role="option"
            aria-selected={distance === 0}
            onClick={(event) =>
              event.currentTarget.parentElement?.scrollTo({
                top: i * ROW_HEIGHT,
                behavior: "smooth",
              })
            }
            className={`typo-heading1-semibold flex h-10 w-full cursor-pointer snap-center items-center justify-center px-1 whitespace-nowrap ${
              distance === 0 ? "text-gray-900" : distance === 1 ? "text-gray-500" : "text-gray-400"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
