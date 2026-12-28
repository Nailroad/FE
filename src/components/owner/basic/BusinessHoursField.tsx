/*
 * 사장님 페이지 - 기본 정보 등록 (1/4) · 샵 수정 기본 정보 탭
 * 영업시간 섹션 - 선택칸 (누르면 월~일 펼침, 시간 칸을 누르면 휠 시트 8444)
 */
"use client";

import { useState } from "react";

import ClockIcon from "@/components/icons/ClockIcon";
import NavArrowDownIcon from "@/components/icons/NavArrowDownIcon";
import NavArrowUpIcon from "@/components/icons/NavArrowUpIcon";
import { type ShopHours, WEEK_DAYS } from "@/components/owner/shopInfo";
import type { DayOfWeek } from "@/types/shop";

const CELL =
  "rounded-medium p-small2 typo-body2-medium flex-1 cursor-pointer border border-gray-300 bg-white text-left";

/** 칸 문구: 아직 없음 / 모든 요일 같으면 그 시간 / 요일별로 다름 */
function hoursLabel(hours: ShopHours) {
  const days = WEEK_DAYS.map(({ day }) => hours[day]);
  if (days.every((value) => !value)) return null;

  if (days.some((value) => value && !value.closed && (!value.open || !value.close || value.open === value.close))) {
    return "오픈·마감 시간을 확인해주세요";
  }

  const [first] = days;
  const sameEveryDay =
    first &&
    !first.closed &&
    !!first.open &&
    !!first.close &&
    days.every(
      (value) => value && !value.closed && value.open === first.open && value.close === first.close,
    );
  return sameEveryDay
    ? `${first.open} - ${first.close}${first.close! < first.open! ? " (+1일)" : ""}`
    : "요일별 영업시간 설정됨";
}

type BusinessHoursFieldProps = {
  hours: ShopHours;
  /** 시간 칸을 누르면 (요일, 오픈 / 마감) */
  onEdit: (day: DayOfWeek, kind: "open" | "close") => void;
};

export default function BusinessHoursField({ hours, onEdit }: BusinessHoursFieldProps) {
  const [open, setOpen] = useState(false);
  const label = hoursLabel(hours);
  const ArrowIcon = open ? NavArrowUpIcon : NavArrowDownIcon;

  return (
    <div className="flex flex-col">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className={`p-small2 flex w-full cursor-pointer items-center justify-between gap-2.5 border border-gray-300 bg-white ${
          open ? "rounded-t-medium" : "rounded-medium"
        }`}
      >
        <span className="gap-medium flex min-w-0 items-center">
          <ClockIcon className="shrink-0 text-gray-500" />
          <span
            className={`typo-body2-medium truncate ${label ? "text-gray-600" : "text-gray-500"}`}
          >
            {label ?? "영업시간을 설정해주세요"}
          </span>
        </span>
        <ArrowIcon className="shrink-0 text-gray-900" />
      </button>

      {open && (
        <div className="rounded-b-medium p-small2 gap-medium flex flex-col border-x border-b border-gray-300 bg-white">
          {WEEK_DAYS.map(({ day, label: dayLabel }) => {
            const value = hours[day];
            return (
              <div key={day} className="gap-medium2 flex items-center">
                <span className="typo-body2-semibold text-gray-900">{dayLabel}</span>
                <div className="gap-small flex flex-1">
                  {(["open", "close"] as const).map((kind) => {
                    const time = value?.closed ? "휴무" : value?.[kind];
                    return (
                      <button
                        key={kind}
                        type="button"
                        aria-label={`${dayLabel}요일 ${kind === "open" ? "오픈" : "마감"}시간`}
                        onClick={() => onEdit(day, kind)}
                        className={`${CELL} ${time && !value?.closed ? "text-gray-900" : "text-gray-500"}`}
                      >
                        {time ?? "시간 선택"}
                        {kind === "close" && value?.open && value.close && value.close < value.open
                          ? " (+1일)"
                          : ""}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
