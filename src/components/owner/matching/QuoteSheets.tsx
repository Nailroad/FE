"use client";

/**
 * 견적 응답 작성에서 여는 바텀시트 / 팝업
 * 피그마: 2차_사장님 → 매칭탭 → Frame 8465 (소요 시간), Frame 8466 (시술 불가), pop-up (전달 완료)
 */

import { type UIEvent, useRef, useState } from "react";

import Button from "@/components/common/Button";
import BottomSheet from "@/components/design/filter/BottomSheet";
import CloseIcon from "@/components/icons/CloseIcon";
import CompleteCheckIcon from "@/components/icons/CompleteCheckIcon";
import MyDialog from "@/components/my/MyDialog";

// 서버 기준: 10분 ~ 12시간
const HOURS = Array.from({ length: 13 }, (_, hour) => hour);
const MAX_MINUTES = 12 * 60;
const MINUTES = [0, 10, 20, 30, 40, 50];
const ROW_HEIGHT = 40;

const secondaryButton =
  "rounded-medium2 typo-body1-semibold flex h-[52px] flex-1 items-center justify-center border border-gray-300 bg-white text-gray-900";

/** 예상 소요 시간 휠 (시간 / 분) */
export function DurationSheet({
  open,
  value,
  onClose,
  onSelect,
}: {
  open: boolean;
  value: number;
  onClose: () => void;
  onSelect: (minutes: number) => void;
}) {
  return (
    <BottomSheet open={open} onClose={onClose} label="예상 소요 시간" heightClassName="h-auto">
      {/* 열 때마다 현재 값에서 다시 시작하도록 key로 새로 그림 */}
      {open && <DurationPicker key={value} value={value} onClose={onClose} onSelect={onSelect} />}
    </BottomSheet>
  );
}

function DurationPicker({
  value,
  onClose,
  onSelect,
}: {
  value: number;
  onClose: () => void;
  onSelect: (minutes: number) => void;
}) {
  const [hour, setHour] = useState(Math.min(Math.floor(value / 60), HOURS.at(-1)!));
  const [minute, setMinute] = useState(Math.round((value % 60) / 10) * 10);

  return (
    <div className="flex flex-col gap-5">
      <div className="px-medium flex flex-col gap-4">
        <h2 className="typo-heading2-semibold text-gray-900">예상 소요 시간</h2>
        <div className="relative flex justify-center gap-10">
          <span
            aria-hidden="true"
            className="rounded-medium pointer-events-none absolute inset-x-0 top-1/2 h-10 -translate-y-1/2 bg-gray-100"
          />
          <WheelColumn label="시간" options={HOURS} value={hour} unit="시간" onChange={setHour} />
          <WheelColumn label="분" options={MINUTES} value={minute} unit="분" onChange={setMinute} />
        </div>
      </div>
      <div className="px-medium flex gap-3">
        <button type="button" onClick={onClose} className={secondaryButton}>
          취소
        </button>
        <Button
          className="flex-1"
          disabled={hour * 60 + minute === 0}
          onClick={() => onSelect(Math.min(hour * 60 + minute, MAX_MINUTES))}
        >
          선택 완료
        </Button>
      </div>
    </div>
  );
}

/** 스크롤해서 가운데 칸을 고르는 휠 한 줄 (5칸 보임) */
function WheelColumn({
  label,
  options,
  value,
  unit,
  onChange,
}: {
  label: string;
  options: number[];
  value: number;
  unit: string;
  onChange: (value: number) => void;
}) {
  const index = Math.max(0, options.indexOf(value));
  const initialIndex = useRef(index);

  function handleScroll(event: UIEvent<HTMLDivElement>) {
    const next = Math.round(event.currentTarget.scrollTop / ROW_HEIGHT);
    const option = options[Math.min(options.length - 1, Math.max(0, next))];
    if (option !== value) onChange(option);
  }

  return (
    <div
      role="listbox"
      aria-label={label}
      ref={(node) => {
        // 처음 열 때 현재 값 위치로 스크롤
        if (node && initialIndex.current !== -1) {
          node.scrollTop = initialIndex.current * ROW_HEIGHT;
          initialIndex.current = -1;
        }
      }}
      onScroll={handleScroll}
      className="relative h-[200px] w-[88px] snap-y snap-mandatory [scrollbar-width:none] overflow-y-auto py-20 [&::-webkit-scrollbar]:hidden"
    >
      {options.map((option, i) => {
        const distance = Math.abs(i - index);
        return (
          <button
            key={option}
            type="button"
            role="option"
            aria-selected={distance === 0}
            onClick={(event) =>
              event.currentTarget.parentElement?.scrollTo({
                top: i * ROW_HEIGHT,
                behavior: "smooth",
              })
            }
            className={`typo-heading1-semibold flex h-10 w-full snap-center items-center justify-center ${
              distance === 0 ? "text-gray-900" : distance === 1 ? "text-gray-500" : "text-gray-400"
            }`}
          >
            {option}
            {unit}
          </button>
        );
      })}
    </div>
  );
}

const REASON_MAX = 20;

/** 시술 불가 사유 입력 */
export function RejectSheet({
  open,
  onClose,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (reason: string) => void;
}) {
  const [reason, setReason] = useState("");

  return (
    <BottomSheet open={open} onClose={onClose} label="시술 불가" heightClassName="h-auto">
      <div className="flex flex-col gap-5">
        <div className="px-medium flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <h2 className="typo-heading2-semibold text-gray-900">시술 불가</h2>
            <p className="typo-body2-medium text-gray-600">
              견적을 제공하기 어려운 사유를 입력해 주세요
            </p>
          </div>
          <label className="flex flex-col gap-1">
            <span className="sr-only">시술 불가 사유</span>
            <textarea
              value={reason}
              maxLength={REASON_MAX}
              onChange={(event) => setReason(event.target.value)}
              className="rounded-medium p-medium typo-body2-medium h-[104px] resize-none border border-gray-300 text-gray-900 outline-none focus:border-gray-900"
            />
            <span className="typo-caption1-medium text-right text-gray-500">
              {reason.length}/{REASON_MAX}
            </span>
          </label>
        </div>
        <div className="px-medium flex gap-3">
          <button type="button" onClick={onClose} className={secondaryButton}>
            취소
          </button>
          <Button
            className="flex-1"
            disabled={!reason.trim()}
            onClick={() => onSubmit(reason.trim())}
          >
            시술 불가
          </Button>
        </div>
      </div>
    </BottomSheet>
  );
}

/** 견적 전달 완료 팝업 */
export function QuoteSentDialog({ onClose }: { onClose: () => void }) {
  return (
    <MyDialog label="견적 전달 완료" onDismiss={onClose}>
      <div className="flex flex-col items-center gap-9 p-5">
        <div className="flex w-full flex-col items-end gap-1">
          <button
            type="button"
            aria-label="닫기"
            onClick={onClose}
            className="flex size-5 items-center justify-center text-gray-600"
          >
            <CloseIcon />
          </button>
          <div className="flex w-full flex-col items-center gap-6">
            <CompleteCheckIcon size={80} />
            <div className="flex flex-col items-center gap-1 text-center">
              <p className="typo-heading2-semibold text-gray-900">견적 전달이 완료되었어요</p>
              <p className="typo-body1-medium text-gray-600">
                고객이 예약을 요청하면
                <br />
                알림으로 알려드릴게요
              </p>
            </div>
          </div>
        </div>
        <Button className="h-[50px]!" onClick={onClose}>
          확인
        </Button>
      </div>
    </MyDialog>
  );
}
