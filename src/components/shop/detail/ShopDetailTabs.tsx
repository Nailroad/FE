/*
 * 샵 상세 - 탭 (기본 정보 / 가격 정보 / 디자인 / 디자이너 / 리뷰)
 * 공통 Tab은 body1이라 피그마(body2, 높이 48)에 맞춰 따로 만듦
 */
"use client";

export const SHOP_DETAIL_TABS = [
  { value: "basic", label: "기본 정보" },
  { value: "price", label: "가격 정보" },
  { value: "design", label: "디자인" },
  { value: "designer", label: "디자이너" },
  { value: "review", label: "리뷰" },
] as const;

export type ShopDetailTab = (typeof SHOP_DETAIL_TABS)[number]["value"];

type ShopDetailTabsProps = {
  value: ShopDetailTab;
  onChange: (tab: ShopDetailTab) => void;
};

export default function ShopDetailTabs({ value, onChange }: ShopDetailTabsProps) {
  return (
    <div role="tablist" aria-label="샵 정보" className="px-medium flex h-12">
      {SHOP_DETAIL_TABS.map((tab) => {
        const active = tab.value === value;
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.value)}
            className={`relative flex-1 cursor-pointer py-3.5 ${
              active ? "typo-body2-semibold text-black" : "typo-body2-medium text-gray-500"
            }`}
          >
            {tab.label}
            {active && (
              <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px] bg-gray-900" />
            )}
          </button>
        );
      })}
    </div>
  );
}
