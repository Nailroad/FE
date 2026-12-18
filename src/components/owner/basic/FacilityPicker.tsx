/*
 * 사장님 페이지 - 기본 정보 등록 (1/4)
 * 편의시설 섹션 - 여러 개 선택 칸
 */

import CheckBadgeIcon from "@/components/icons/CheckBadgeIcon";
import type { ShopFacility } from "@/components/owner/shopInfo";

const FACILITIES = [
  { value: "parking", label: "주차 가능" },
  { value: "wifi", label: "와이파이" },
  { value: "card", label: "카드 결제" },
  { value: "restroom", label: "화장실" },
  { value: "pet", label: "반려동물" },
  { value: "wheelchair", label: "휠체어 가능" },
] as const satisfies readonly { value: ShopFacility; label: string }[];

type FacilityPickerProps = {
  selected: ShopFacility[];
  onChange: (selected: ShopFacility[]) => void;
};

/**
 * 편의시설 여러 개 선택 (한 줄 4칸)
 * - TODO: 칸 안 아이콘 (디자인 전달 예정)
 */
export default function FacilityPicker({ selected, onChange }: FacilityPickerProps) {
  const toggle = (value: ShopFacility) =>
    onChange(selected.includes(value) ? selected.filter((v) => v !== value) : [...selected, value]);

  return (
    <div className="gap-x-medium2 gap-y-medium grid grid-cols-4">
      {FACILITIES.map(({ value, label }) => {
        const active = selected.includes(value);
        return (
          <button
            key={value}
            type="button"
            aria-pressed={active}
            onClick={() => toggle(value)}
            className="gap-medium flex cursor-pointer flex-col items-center"
          >
            <span
              className={`rounded-medium relative aspect-square w-full border ${
                active ? "border-[#ed5564] bg-[#fff3f5]" : "border-transparent bg-gray-100"
              }`}
            >
              {active && (
                <CheckBadgeIcon className="absolute top-[3px] right-[3px] text-[#ed5564]" />
              )}
            </span>
            <span className="typo-body2-medium text-center text-gray-600">{label}</span>
          </button>
        );
      })}
    </div>
  );
}
