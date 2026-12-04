import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & {
  size?: number | string;
};

/** 이미지 업로드 아이콘 (68 × 68). 색은 currentColor (피그마: #969296 = gray-500) */
export default function ImageUploadIcon({
  size = 68,
  width = size,
  height = size,
  ...props
}: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 68 68"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M36.8333 59.5H10.2C9.74913 59.5 9.31673 59.3209 8.99792 59.0021C8.67911 58.6833 8.5 58.2509 8.5 57.8V10.2C8.5 9.74913 8.67911 9.31673 8.99792 8.99792C9.31673 8.67911 9.74913 8.5 10.2 8.5H57.8C58.2509 8.5 58.6833 8.67911 59.0021 8.99792C59.3209 9.31673 59.5 9.74913 59.5 10.2V36.8333"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.5 45.3333L28.3333 36.8333L43.9167 43.9167M45.3333 53.8333H53.8333M53.8333 53.8333H62.3333M53.8333 53.8333V45.3333M53.8333 53.8333V62.3333M45.3333 28.3333C43.8304 28.3333 42.3891 27.7363 41.3264 26.6736C40.2637 25.6109 39.6667 24.1696 39.6667 22.6667C39.6667 21.1638 40.2637 19.7224 41.3264 18.6597C42.3891 17.597 43.8304 17 45.3333 17C46.8362 17 48.2776 17.597 49.3403 18.6597C50.403 19.7224 51 21.1638 51 22.6667C51 24.1696 50.403 25.6109 49.3403 26.6736C48.2776 27.7363 46.8362 28.3333 45.3333 28.3333Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
