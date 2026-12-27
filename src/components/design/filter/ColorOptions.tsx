import {
  FILTER_OPTIONS,
  getColorSwatch,
  GLASS_SHADOW,
  LIGHT_COLORS,
  METAL_COLORS,
  METAL_TEXTURE_URL,
  toFilterItem,
} from "@/components/design/filter/filterOptions";
import type { DesignFilterItem } from "@/types/design";

type ColorOptionsProps = {
  options?: readonly (string | DesignFilterItem)[];
  /** 선택된 색상들 */
  selected: readonly string[];
  /** 동그라미를 눌렀을 때 (선택 ↔ 해제) */
  onToggle: (value: string) => void;
};

/**
 * 색상 동그라미 + 이름. 선택하면 체크 표시
 * - 5열 그리드: 표 전체는 가운데, 칸은 왼쪽부터 채움
 */
export default function ColorOptions({
  selected,
  onToggle,
  options = FILTER_OPTIONS.color,
}: ColorOptionsProps) {
  return (
    <div className="px-large grid grid-cols-[repeat(5,60px)] justify-center gap-x-2 gap-y-3 self-stretch">
      {options.map((option) => {
        const { code, label: color } = toFilterItem(option);
        const active = selected.includes(code);
        const light = LIGHT_COLORS.has(color);
        const metal = METAL_COLORS.has(color);
        const swatch = getColorSwatch({ code, label: color });

        return (
          <button
            key={code}
            type="button"
            aria-pressed={active}
            onClick={() => onToggle(code)}
            className="gap-medium flex cursor-pointer flex-col items-center px-1 py-2"
          >
            <span
              className={`flex size-12 items-center justify-center rounded-full ${
                light ? "border border-gray-300" : ""
              }`}
              style={{
                background: metal ? `url(${METAL_TEXTURE_URL}) center / cover, ${swatch}` : swatch,
                backgroundBlendMode: metal ? "multiply" : undefined,
                boxShadow: color === "투명" ? GLASS_SHADOW : undefined,
              }}
            >
              {active && (
                <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">
                  <path
                    d="M16.5 24.75L22.5 30.75L31.5 17.25"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    // 밝은 색은 회색 체크(#736F73), 나머지는 흰색 체크
                    stroke={light ? "#736f73" : "#ffffff"}
                  />
                </svg>
              )}
            </span>
            <span className="typo-caption1-medium text-center text-gray-900">{color}</span>
          </button>
        );
      })}
    </div>
  );
}
