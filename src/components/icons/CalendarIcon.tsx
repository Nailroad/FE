import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number | string };

export default function CalendarIcon({
  size = 16,
  width = size,
  height = size,
  ...props
}: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M4.79167 2.5V3.875M4.79167 3.875H3.875C3.51033 3.875 3.16059 4.01987 2.90273 4.27773C2.64487 4.53559 2.5 4.88533 2.5 5.25V7.54167M4.79167 3.875H11.2083M11.2083 2.5V3.875M11.2083 3.875H12.125C12.4897 3.875 12.8394 4.01987 13.0973 4.27773C13.3551 4.53559 13.5 4.88533 13.5 5.25V7.54167M2.5 7.54167V12.125C2.5 12.4897 2.64487 12.8394 2.90273 13.0973C3.16059 13.3551 3.51033 13.5 3.875 13.5H12.125C12.4897 13.5 12.8394 13.3551 13.0973 13.0973C13.3551 12.8394 13.5 12.4897 13.5 12.125V7.54167M2.5 7.54167C2.5 7.17699 2.64487 6.82726 2.90273 6.5694C3.16059 6.31153 3.51033 6.16667 3.875 6.16667H12.125C12.4897 6.16667 12.8394 6.31153 13.0973 6.5694C13.3551 6.82726 13.5 7.17699 13.5 7.54167"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
