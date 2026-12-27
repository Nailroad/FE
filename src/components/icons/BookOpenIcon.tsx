import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number | string };

export default function BookOpenIcon({
  size = 24,
  width = size,
  height = size,
  ...props
}: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <g
        transform="translate(1.53 3.15)"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M10.47 3.02C8.63 1.4 6.8 0.75 3.99 0.75H2.37C1.29 0.75 0.75 1.29 0.75 2.37V14.47C0.75 15.55 1.29 16.09 2.37 16.09H3.99C6.8 16.09 8.63 16.73 10.47 18.35C12.31 16.73 14.14 16.09 16.95 16.09H18.57C19.65 16.09 20.19 15.55 20.19 14.47V2.37C20.19 1.29 19.65 0.75 18.57 0.75H16.95C14.14 0.75 12.31 1.4 10.47 3.02Z" />
        <path d="M10.47 3.02V18.35" />
      </g>
    </svg>
  );
}
