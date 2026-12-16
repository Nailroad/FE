/*
 * 사장님 페이지 - 샵 정보 기본 정보 섹션
 * '이벤트 추가' 바텀시트 (피그마 8445)
 */
"use client";

import { useState } from "react";

import Button from "@/components/common/Button";
import BottomSheet from "@/components/design/filter/BottomSheet";
import type { ShopEvent } from "@/components/owner/shopInfo";
import OptionButtons from "@/components/quote/OptionButtons";

const DISCOUNT_OPTIONS = [
  { value: "percent", label: "퍼센트로 할인" },
  { value: "amount", label: "금액으로 할인" },
] as const;

const DESCRIPTION_MAX = 50;

const FIELD =
  "rounded-medium typo-body2-medium p-small2 w-full border border-gray-300 bg-white text-gray-900 placeholder:text-gray-500 focus:outline-none";

type EventSheetProps = {
  open: boolean;
  onClose: () => void;
  onSubmit: (event: ShopEvent) => void;
};

/**
 * - 할인 방식은 퍼센트로 시작, 바꾸면 단위만 % ↔ 원
 * - 이벤트명 + 할인 값이 있어야 완료 활성 (상세 설명은 선택, 최대 50자)
 */
export default function EventSheet({ open, onClose, onSubmit }: EventSheetProps) {
  const [name, setName] = useState("");
  const [discountType, setDiscountType] = useState<ShopEvent["discountType"]>("percent");
  const [discount, setDiscount] = useState("");
  const [description, setDescription] = useState("");

  const amount = Number(discount);
  const canSubmit = !!name.trim() && amount > 0;

  const changeDiscount = (input: string) => {
    const digits = input.replace(/\D/g, "").replace(/^0+/, "");
    setDiscount(discountType === "percent" && Number(digits) > 100 ? "100" : digits);
  };

  const handleSubmit = () => {
    if (!canSubmit) return;
    onSubmit({
      id: crypto.randomUUID(),
      name: name.trim(),
      discountType,
      discount: amount,
      description: description.trim(),
    });
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      label="이벤트 추가"
      heightClassName="max-h-[90dvh] overflow-y-auto"
    >
      <div className="px-medium gap-large flex flex-col">
        {/* TODO: 시트 제목 규격 */}
        <h2 className="typo-heading1-semibold text-gray-900">이벤트 추가</h2>

        <div className="gap-medium flex flex-col">
          <label htmlFor="event-name" className="typo-body1-semibold text-gray-900">
            이벤트명
          </label>
          <input
            id="event-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="예 : 첫방문 할인"
            className={FIELD}
          />
        </div>

        <div className="gap-medium flex flex-col">
          <h3 className="typo-body1-semibold text-gray-900">할인 방식</h3>
          <OptionButtons
            options={DISCOUNT_OPTIONS}
            selected={[discountType]}
            onSelect={(type) => {
              setDiscountType(type);
              setDiscount("");
            }}
          />
          <div className={`${FIELD} gap-medium flex items-center`}>
            <input
              inputMode="numeric"
              value={discountType === "amount" && discount ? amount.toLocaleString() : discount}
              onChange={(e) => changeDiscount(e.target.value)}
              aria-label={discountType === "percent" ? "할인율" : "할인 금액"}
              className="min-w-0 flex-1 bg-transparent text-right focus:outline-none"
            />
            <span className="text-gray-500">{discountType === "percent" ? "%" : "원"}</span>
          </div>
        </div>

        <div className="gap-medium flex flex-col">
          <label htmlFor="event-description" className="typo-body1-semibold text-gray-900">
            상세 설명
          </label>
          <div className="gap-small flex flex-col items-end">
            <textarea
              id="event-description"
              value={description}
              onChange={(e) => setDescription(e.target.value.slice(0, DESCRIPTION_MAX))}
              placeholder="할인 대상 및 적용 조건을 입력해주세요"
              className={`${FIELD} p-medium h-[104px] resize-none`}
            />
            <span className="typo-caption1-medium text-gray-500">
              {description.length}/{DESCRIPTION_MAX}
            </span>
          </div>
        </div>

        <div className="gap-medium2 flex">
          <button
            type="button"
            onClick={onClose}
            className="rounded-medium2 typo-body1-semibold h-[52px] flex-1 cursor-pointer border border-gray-300 bg-white text-gray-900"
          >
            취소
          </button>
          <Button disabled={!canSubmit} onClick={handleSubmit} className="flex-1">
            완료
          </Button>
        </div>
      </div>
    </BottomSheet>
  );
}
