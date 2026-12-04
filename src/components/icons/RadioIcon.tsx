import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & {
  size?: number | string;
  /** true면 선택됨 (빨간 테두리 + 가운데 점), false면 회색 빈 동그라미 */
  active?: boolean;
};

/** 라디오 동그라미 (20 × 20, 피그마 색 고정) */
export default function RadioIcon({
  size = 20,
  width = size,
  height = size,
  active = false,
  ...props
}: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {active ? (
        <>
          <circle cx="9.99949" cy="10.0005" r="5.83348" fill="#ED5564" />
          <circle cx="10" cy="10" r="9.5" stroke="#ED5564" />
        </>
      ) : (
        <circle cx="10" cy="10" r="9.5" stroke="#BAB6B9" />
      )}
    </svg>
  );
}
