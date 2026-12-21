/*
 * 사장님 페이지 - 기본 정보 등록 (1/4)
 * 편의시설 섹션 - 여러 개 선택 칸
 */

import type { ComponentType } from "react";

import CheckBadgeIcon from "@/components/icons/CheckBadgeIcon";
import CardIcon from "@/components/icons/facilities/CardIcon";
import ParkingIcon from "@/components/icons/facilities/ParkingIcon";
import PetIcon from "@/components/icons/facilities/PetIcon";
import RestroomIcon from "@/components/icons/facilities/RestroomIcon";
import WheelchairIcon from "@/components/icons/facilities/WheelchairIcon";
import WifiIcon from "@/components/icons/facilities/WifiIcon";
import type { ShopFacility } from "@/components/owner/shopInfo";

type Facility = {
  value: ShopFacility;
  label: string;
  Icon: ComponentType<{ className?: string }>;
};

export const FACILITIES: Facility[] = [
  { value: "parking", label: "주차 가능", Icon: ParkingIcon },
  { value: "wifi", label: "와이파이", Icon: WifiIcon },
  { value: "card", label: "카드 결제", Icon: CardIcon },
  { value: "restroom", label: "화장실", Icon: RestroomIcon },
  { value: "pet", label: "반려동물", Icon: PetIcon },
  { value: "wheelchair", label: "휠체어 가능", Icon: WheelchairIcon },
];

type FacilityPickerProps = {
  selected: ShopFacility[];
  onChange: (selected: ShopFacility[]) => void;
};

/**
 * 편의시설 여러 개 선택 (한 줄 4칸)
 */
export default function FacilityPicker({ selected, onChange }: FacilityPickerProps) {
  const toggle = (value: ShopFacility) =>
    onChange(selected.includes(value) ? selected.filter((v) => v !== value) : [...selected, value]);

  return (
    <div className="gap-x-medium2 gap-y-medium grid grid-cols-4">
      {FACILITIES.map(({ value, label, Icon }) => {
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
              className={`rounded-medium relative flex aspect-square w-full items-center justify-center border ${
                active ? "border-[#ed5564] bg-[#fff3f5]" : "border-transparent bg-gray-100"
              }`}
            >
              <Icon className="text-gray-600" />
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
