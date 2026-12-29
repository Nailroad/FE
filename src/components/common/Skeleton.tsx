import type { ReactNode } from "react";

export function SkeletonGroup({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div role="status" aria-label="로딩 중" aria-busy="true" className={className}>
      <div aria-hidden="true" className="skeleton-group">
        {children}
      </div>
    </div>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`skeleton-placeholder rounded-medium bg-gray-200 ${className}`}
    />
  );
}
