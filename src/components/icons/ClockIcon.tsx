import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number | string };

/** 시계 아이콘 (18 × 18). 색은 currentColor */
export default function ClockIcon({ size = 18, width = size, height = size, ...props }: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 18 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M9 17.25C13.5565 17.25 17.25 13.5565 17.25 9C17.25 4.44353 13.5565 0.75 9 0.75C4.44353 0.75 0.75 4.44353 0.75 9C0.75 13.5565 4.44353 17.25 9 17.25Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9 4.05V9H13.95"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
