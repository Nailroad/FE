/*
 * 사장님 페이지 - 가격 정보 등록 (2/4) · 샵 수정 가격 정보 탭
 * 시술 메뉴 섹션 - 메뉴명 + 가격 줄 목록, − 로 삭제, "시술 메뉴 추가"로 아래에 빈 줄 추가
 */
"use client";

import MinusCircleIcon from "@/components/icons/MinusCircleIcon";
import AddButton from "@/components/owner/AddButton";
import type { ShopMenu } from "@/components/owner/shopInfo";

const FIELD =
  "rounded-medium typo-body2-medium p-small2 w-full min-w-0 border border-gray-300 bg-white text-gray-900 placeholder:text-gray-500 focus-within:outline-none";

type PriceInfoSectionProps = {
  value: ShopMenu[];
  onChange: (value: ShopMenu[]) => void;
};

export default function PriceInfoSection({ value, onChange }: PriceInfoSectionProps) {
  const updateMenu = (id: string, values: Partial<ShopMenu>) =>
    onChange(value.map((menu) => (menu.id === id ? { ...menu, ...values } : menu)));

  return (
    <div className="gap-large flex w-full min-w-0 flex-col">
      {value.map((menu, i) => (
        <div key={menu.id} className="gap-medium grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-center">
          <input
            value={menu.name}
            onChange={(e) => updateMenu(menu.id, { name: e.target.value })}
            placeholder="시술 메뉴명"
            aria-label={`${i + 1}번째 시술 메뉴명`}
            className={`${FIELD} focus:outline-none`}
          />
          <label className={`${FIELD} gap-medium flex items-center`}>
            <input
              inputMode="numeric"
              value={menu.price !== undefined ? menu.price.toLocaleString() : ""}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, "");
                updateMenu(menu.id, { price: digits ? Number(digits) : undefined });
              }}
              aria-label={`${i + 1}번째 시술 가격`}
              className="w-0 min-w-0 flex-1 bg-transparent text-right focus:outline-none"
            />
            <span className="shrink-0">원</span>
          </label>
          <button
            type="button"
            aria-label={`${i + 1}번째 시술 메뉴 삭제`}
            onClick={() => onChange(value.filter((m) => m.id !== menu.id))}
            className="shrink-0 cursor-pointer text-[#ed5564]"
          >
            <MinusCircleIcon />
          </button>
        </div>
      ))}

      <AddButton onClick={() => onChange([...value, { id: crypto.randomUUID(), name: "" }])}>
        시술 메뉴 추가
      </AddButton>
    </div>
  );
}
