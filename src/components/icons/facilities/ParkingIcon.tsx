import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export default function ParkingIcon({
  size = 40,
  width = size,
  height = size,
  ...props
}: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M31.4706 8.818C31.1176 7.756 30.4294 7 29.2647 7H10.7353C9.57059 7 8.9 7.756 8.52941 8.818L5 19.15V32.65C5 33.64 5.35294 34 6.32353 34H7.20588C8.17647 34 8.52941 33.64 8.52941 32.65V30.4H31.4706V32.65C31.4706 33.64 31.8235 34 32.7941 34H33.6765C34.6471 34 35 33.64 35 32.65V19.15L31.4706 8.818Z"
        stroke="currentColor"
        strokeWidth="1.25"
      />
      <path
        d="M10.7692 25C10.3 25 9.84999 24.7893 9.5182 24.4142C9.1864 24.0391 9 23.5304 9 23C9 22.4696 9.1864 21.9609 9.5182 21.5858C9.84999 21.2107 10.3 21 10.7692 21C11.2385 21 11.6885 21.2107 12.0203 21.5858C12.3521 21.9609 12.5385 22.4696 12.5385 23C12.5385 23.5304 12.3521 24.0391 12.0203 24.4142C11.6885 24.7893 11.2385 25 10.7692 25ZM30.2308 25C29.7615 25 29.3115 24.7893 28.9797 24.4142C28.6479 24.0391 28.4615 23.5304 28.4615 23C28.4615 22.4696 28.6479 21.9609 28.9797 21.5858C29.3115 21.2107 29.7615 21 30.2308 21C30.7 21 31.15 21.2107 31.4818 21.5858C31.8136 21.9609 32 22.4696 32 23C32 23.5304 31.8136 24.0391 31.4818 24.4142C31.15 24.7893 30.7 25 30.2308 25Z"
        stroke="currentColor"
        strokeWidth="1.25"
      />
      <path
        d="M9 16L11.2 10H28.8L31 16H9Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
    </svg>
  );
}
