import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export default function WifiIcon({ size = 40, width = size, height = size, ...props }: IconProps) {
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
        d="M21.6004 30.6C21.6004 31.0243 21.4318 31.4313 21.1318 31.7314C20.8317 32.0314 20.4247 32.2 20.0004 32.2C19.576 32.2 19.1691 32.0314 18.869 31.7314C18.569 31.4313 18.4004 31.0243 18.4004 30.6C18.4004 30.1757 18.569 29.7687 18.869 29.4686C19.1691 29.1686 19.576 29 20.0004 29C20.4247 29 20.8317 29.1686 21.1318 29.4686C21.4318 29.7687 21.6004 30.1757 21.6004 30.6Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.1342 25.1997C14.3732 23.4215 17.1418 22.4419 20.0009 22.4163C23.5009 22.4163 25.9176 23.6497 27.8676 25.1997M6.83424 19.9163C10.5919 16.9618 15.2211 15.3328 20.0009 15.283C25.8509 15.283 29.9342 17.333 33.1676 19.9163M2.76758 13.883C7.68672 10.0194 13.7461 7.89211 20.0009 7.83301C27.6676 7.83301 33.0009 10.4997 37.2342 13.8997"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
