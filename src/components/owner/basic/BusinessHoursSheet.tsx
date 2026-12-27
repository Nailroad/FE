/*
 * 사장님 페이지 - 기본 정보 등록 (1/4) · 샵 수정 기본 정보 탭
 * 영업시간 섹션 - 요일별 오픈 / 마감 시간 휠 시트 (피그마 8444)
 */
"use client";

import { useState } from "react";

import Button from "@/components/common/Button";
import WheelPicker, { type WheelOption } from "@/components/common/WheelPicker";
import BottomSheet from "@/components/design/filter/BottomSheet";
import RadioIcon from "@/components/icons/RadioIcon";
import type { ShopDayHours } from "@/components/owner/shopInfo";

/** 0시 → "오전 12시", 13시 → "오후 1시" */
const HOUR_OPTIONS: WheelOption<number>[] = Array.from({ length: 24 }, (_, hour) => ({
  value: hour,
  label: `${hour < 12 ? "오전" : "오후"} ${hour % 12 || 12}시`,
}));

const MINUTE_OPTIONS: WheelOption<number>[] = [0, 10, 20, 30, 40, 50].map((minute) => ({
  value: minute,
  label: `${minute}분`,
}));

// 아직 안 정한 칸을 열면 보여줄 시간
const DEFAULT_TIME = { open: "10:00", close: "20:00" };

export type HoursTarget = { dayLabel: string; kind: "open" | "close" };

type BusinessHoursSheetProps = {
  /** 연 칸 (null이면 닫힘) */
  target: HoursTarget | null;
  value: ShopDayHours | undefined;
  onClose: () => void;
  onSubmit: (value: ShopDayHours) => void;
};

/** 휴무일로 지정하면 그 요일은 시간 없이 휴무 */
export default function BusinessHoursSheet({
  target,
  value,
  onClose,
  onSubmit,
}: BusinessHoursSheetProps) {
  return (
    <BottomSheet
      open={!!target}
      onClose={onClose}
      label={
        target
          ? `${target.dayLabel}요일 ${target.kind === "open" ? "오픈" : "마감"}시간`
          : "영업시간"
      }
      heightClassName="h-auto"
    >
      {/* 열 때마다 그 칸의 현재 값에서 시작 */}
      {target && (
        <HoursPicker
          key={`${target.dayLabel}-${target.kind}`}
          target={target}
          value={value}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      )}
    </BottomSheet>
  );
}

function HoursPicker({
  target,
  value,
  onClose,
  onSubmit,
}: {
  target: HoursTarget;
  value: ShopDayHours | undefined;
  onClose: () => void;
  onSubmit: (value: ShopDayHours) => void;
}) {
  const [hour, minute] = (value?.[target.kind] ?? DEFAULT_TIME[target.kind]).split(":").map(Number);
  const [selectedHour, setSelectedHour] = useState(hour);
  // 10분 단위가 아닌 값(API)은 가까운 10분으로
  const [selectedMinute, setSelectedMinute] = useState(Math.min(50, Math.round(minute / 10) * 10));
  const [closed, setClosed] = useState(value?.closed ?? false);

  const handleSubmit = () => {
    if (closed) return onSubmit({ closed: true });
    const time = `${String(selectedHour).padStart(2, "0")}:${String(selectedMinute).padStart(2, "0")}`;
    onSubmit({
      closed: false,
      // 휴무였던 요일을 다시 열면 반대쪽 시간은 기본값으로
      open: value?.closed ? DEFAULT_TIME.open : value?.open,
      close: value?.closed ? DEFAULT_TIME.close : value?.close,
      [target.kind]: time,
    });
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="px-medium gap-large flex flex-col">
        <div className="gap-large flex flex-col">
          <h2 className="typo-heading2-semibold text-gray-900">
            {target.dayLabel}요일 {target.kind === "open" ? "오픈" : "마감"}시간
          </h2>
          <label className="gap-medium flex w-fit cursor-pointer items-center">
            <input
              type="checkbox"
              checked={closed}
              onChange={(e) => setClosed(e.target.checked)}
              className="sr-only"
            />
            <RadioIcon active={closed} />
            <span className="typo-body1-medium text-gray-900">휴무일로 지정</span>
          </label>
        </div>
        <WheelPicker
          disabled={closed}
          columns={[
            { label: "시", options: HOUR_OPTIONS, value: selectedHour, onChange: setSelectedHour },
            {
              label: "분",
              options: MINUTE_OPTIONS,
              value: selectedMinute,
              onChange: setSelectedMinute,
            },
          ]}
        />
      </div>
      <div className="px-medium gap-medium2 flex">
        <button
          type="button"
          onClick={onClose}
          className="rounded-medium2 typo-body1-semibold h-[52px] flex-1 cursor-pointer border border-gray-300 bg-white text-gray-900"
        >
          취소
        </button>
        <Button onClick={handleSubmit} className="flex-1">
          선택 완료
        </Button>
      </div>
    </div>
  );
}
