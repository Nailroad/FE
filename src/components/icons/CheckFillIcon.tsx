import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & {
  size?: number | string;
};

/** 채워진 원 + 체크 (색은 currentColor) */
export default function CheckFillIcon({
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
      <path
        d="M11.9995 1.25C6.06251 1.25 1.24951 6.063 1.24951 12C1.24951 17.937 6.06251 22.75 11.9995 22.75C17.9365 22.75 22.7495 17.937 22.7495 12C22.7495 6.063 17.9365 1.25 11.9995 1.25ZM7.52951 11.97C7.38734 11.8375 7.19929 11.7654 7.00499 11.7688C6.81069 11.7723 6.6253 11.851 6.48789 11.9884C6.35048 12.1258 6.27176 12.3112 6.26834 12.5055C6.26491 12.6998 6.33703 12.8878 6.46951 13.03L9.46951 16.03C9.61014 16.1705 9.80076 16.2493 9.99951 16.2493C10.1983 16.2493 10.3889 16.1705 10.5295 16.03L17.5295 9.03C17.662 8.88783 17.7341 8.69978 17.7307 8.50548C17.7273 8.31118 17.6485 8.12579 17.5111 7.98838C17.3737 7.85097 17.1883 7.77225 16.994 7.76883C16.7997 7.7654 16.6117 7.83752 16.4695 7.97L9.99951 14.44L7.52951 11.97Z"
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
      />
    </svg>
  );
}
