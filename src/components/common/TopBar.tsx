import type { HTMLAttributes, ReactNode } from "react";

type TopBarProps = HTMLAttributes<HTMLElement> & {
  left?: ReactNode;
  title?: ReactNode;
  right?: ReactNode;
};

export default function TopBar({ left, title, right, className = "", ...props }: TopBarProps) {
  return (
    <div className="pwa-header-slot">
      <header
        className={`px-medium grid h-14 w-full grid-cols-[24px_minmax(0,1fr)_24px] items-center ${className}`}
        {...props}
      >
        <span className="flex size-6 items-center justify-center">{left}</span>
        {title ? (
          <h1 className="typo-heading2-semibold truncate text-center text-gray-900">{title}</h1>
        ) : (
          <span />
        )}
        <span className="flex size-6 items-center justify-center">{right}</span>
      </header>
    </div>
  );
}
