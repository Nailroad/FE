import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & {
  size?: number | string;
  /** true면 반투명 체크 원, false면 윤곽선 원 */
  active?: boolean;
};

const ACTIVE_PATH =
  "M11.9995 1.24997C6.06251 1.24997 1.24951 6.06297 1.24951 12C1.24951 17.937 6.06251 22.75 11.9995 22.75C17.9365 22.75 22.7495 17.937 22.7495 12C22.7495 6.06297 17.9365 1.24997 11.9995 1.24997ZM7.52951 11.97C7.38734 11.8375 7.19929 11.7654 7.00499 11.7688C6.81069 11.7722 6.6253 11.8509 6.48789 11.9883C6.35048 12.1258 6.27176 12.3111 6.26834 12.5054C6.26491 12.6997 6.33703 12.8878 6.46951 13.03L9.46951 16.03C9.61014 16.1704 9.80076 16.2493 9.99951 16.2493C10.1983 16.2493 10.3889 16.1704 10.5295 16.03L17.5295 9.02997C17.662 8.88779 17.7341 8.69975 17.7307 8.50545C17.7273 8.31115 17.6485 8.12576 17.5111 7.98835C17.3737 7.85093 17.1883 7.77222 16.994 7.76879C16.7997 7.76537 16.6117 7.83749 16.4695 7.96997L9.99951 14.44L7.52951 11.97Z";

export default function SelectionCircleIcon({
  size = 24,
  width = size,
  height = size,
  active = false,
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
      {active ? (
        <path
          d={ACTIVE_PATH}
          fill="currentColor"
          fillOpacity="0.4"
          fillRule="evenodd"
          clipRule="evenodd"
        />
      ) : (
        <circle cx="12" cy="12" r="10.25" stroke="currentColor" />
      )}
    </svg>
  );
}
