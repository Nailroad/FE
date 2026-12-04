import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export default function SearchIcon({
  size = 20,
  width = size,
  height = size,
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
      <path
        d="M17.5007 17.5007L13.1698 13.1698M13.1698 13.1698C14.342 11.9977 15.0005 10.4079 15.0005 8.75023C15.0005 7.09257 14.342 5.5028 13.1698 4.33065C11.9977 3.1585 10.4079 2.5 8.75023 2.5C7.09257 2.5 5.5028 3.1585 4.33065 4.33065C3.15851 5.5028 2.5 7.09257 2.5 8.75023C2.5 10.4079 3.1585 11.9977 4.33065 13.1698C5.5028 14.342 7.09257 15.0005 8.75023 15.0005C10.4079 15.0005 11.9977 14.342 13.1698 13.1698Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
