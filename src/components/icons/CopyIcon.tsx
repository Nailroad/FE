import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number | string };

/** 복사 아이콘 (16 × 16). 색은 currentColor */
export default function CopyIcon({ size = 16, width = size, height = size, ...props }: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M12.9333 13.3333H6.4C6.29391 13.3333 6.19217 13.2912 6.11716 13.2162C6.04214 13.1412 6 13.0394 6 12.9333V6.4C6 6.29391 6.04214 6.19217 6.11716 6.11716C6.19217 6.04214 6.29391 6 6.4 6H12.9333C13.0394 6 13.1412 6.04214 13.2162 6.11716C13.2912 6.19217 13.3333 6.29391 13.3333 6.4V12.9333C13.3333 13.0394 13.2912 13.1412 13.2162 13.2162C13.1412 13.2912 13.0394 13.3333 12.9333 13.3333Z" />
      <path d="M9.99935 6.00033V3.06699C9.99935 2.96091 9.95721 2.85916 9.88219 2.78415C9.80718 2.70913 9.70544 2.66699 9.59935 2.66699H3.06602C2.95993 2.66699 2.85819 2.70913 2.78317 2.78415C2.70816 2.85916 2.66602 2.96091 2.66602 3.06699V9.60033C2.66602 9.70641 2.70816 9.80815 2.78317 9.88317C2.85819 9.95818 2.95993 10.0003 3.06602 10.0003H5.99935" />
    </svg>
  );
}
