import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export default function PictureAlbumIcon({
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
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M4 3H17C17.5523 3 18 3.44772 18 4V17C18 17.5523 17.5523 18 17 18H4C3.44772 18 3 17.5523 3 17V4C3 3.44772 3.44772 3 4 3Z"
      />
      <path
        d="M21 6V19.5C21 19.8978 20.842 20.2794 20.5607 20.5607C20.2794 20.842 19.8978 21 19.5 21H6M3 12.5L6.828 9.097C7.01249 8.93302 7.25111 8.84307 7.49794 8.84446C7.74476 8.84584 7.98236 8.93846 8.165 9.1045L13 13.5"
        strokeLinecap="round"
      />
      <path
        d="M11 11.5L13.3925 9.50597C13.5655 9.36193 13.782 9.28045 14.007 9.27474C14.2321 9.26902 14.4524 9.33939 14.6325 9.47447L18 12M3 9.49997V13.5M18 9.49997V13.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
