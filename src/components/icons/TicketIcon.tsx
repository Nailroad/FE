import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number | string };

/** 할인 쿠폰 아이콘 (24 × 24). 색은 currentColor */
export default function TicketIcon({ size = 24, width = size, height = size, ...props }: IconProps) {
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
        d="M9.75 14.25L14.25 9.75M2.75 7.75C2.75 7.21957 2.96071 6.71086 3.33579 6.33579C3.71086 5.96071 4.21957 5.75 4.75 5.75H19.25C19.7804 5.75 20.2891 5.96071 20.6642 6.33579C21.0393 6.71086 21.25 7.21957 21.25 7.75V9.5C20.587 9.5 19.9511 9.76339 19.4822 10.2322C19.0134 10.7011 18.75 11.337 18.75 12C18.75 12.663 19.0134 13.2989 19.4822 13.7678C19.9511 14.2366 20.587 14.5 21.25 14.5V16.25C21.25 16.7804 21.0393 17.2891 20.6642 17.6642C20.2891 18.0393 19.7804 18.25 19.25 18.25H4.75C4.21957 18.25 3.71086 18.0393 3.33579 17.6642C2.96071 17.2891 2.75 16.7804 2.75 16.25V14.5C3.41304 14.5 4.04893 14.2366 4.51777 13.7678C4.98661 13.2989 5.25 12.663 5.25 12C5.25 11.337 4.98661 10.7011 4.51777 10.2322C4.04893 9.76339 3.41304 9.5 2.75 9.5V7.75Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.75 9.75H9.76M14.25 14.25H14.26"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
