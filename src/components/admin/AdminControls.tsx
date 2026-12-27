import Link from "next/link";
import type { ReactNode } from "react";

import Button from "@/components/common/Button";
import TopBar from "@/components/common/TopBar";
import NavArrowBackIcon from "@/components/icons/NavArrowBackIcon";
import MyDialog from "@/components/my/MyDialog";

export function AdminHeader({ title, back }: { title?: string; back?: string }) {
  if (back) {
    return (
      <TopBar
        title={title}
        left={
          <Link href={back} aria-label="이전 페이지">
            <NavArrowBackIcon />
          </Link>
        }
      />
    );
  }
  return (
    <header className="flex h-14 items-center px-5">
      <h1 className="typo-heading1-semibold">{title}</h1>
    </header>
  );
}

export function AdminTabs<T extends string>({
  items,
  value,
  onChange,
  pills = false,
}: {
  items: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  pills?: boolean;
}) {
  return (
    <div
      role="tablist"
      className={pills ? "flex flex-wrap gap-2" : "px-medium flex border-b border-gray-200"}
    >
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          role="tab"
          aria-selected={value === item.value}
          onClick={() => onChange(item.value)}
          className={
            pills
              ? "typo-body2-medium rounded-medium cursor-pointer px-3 py-2 " +
                (value === item.value ? "bg-gray-900 text-white" : "bg-gray-100")
              : "typo-body1-medium flex-1 cursor-pointer border-b-2 py-2 " +
                (value === item.value
                  ? "border-primary-500 text-primary-500"
                  : "border-transparent text-gray-500")
          }
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

export function AdminFilter<T extends string>({
  items,
  value,
  onChange,
}: {
  items: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <select
      aria-label="상태 필터"
      value={value}
      onChange={(e) => onChange(e.target.value as T)}
      className="typo-caption1-medium rounded-medium h-9 cursor-pointer border border-gray-200 bg-white px-2"
    >
      {items.map((item) => (
        <option key={item.value} value={item.value}>
          {item.label}
        </option>
      ))}
    </select>
  );
}

export function AdminBadge({
  label,
  tone = "gray",
}: {
  label: string;
  tone?: "gray" | "yellow" | "green" | "red";
}) {
  const tones = {
    gray: "bg-gray-200 text-gray-600",
    yellow: "bg-[#f8efdb] text-[#ad6800]",
    green: "bg-[#dcefdc] text-[#16852c]",
    red: "bg-red-100 text-red-700",
  };
  return (
    <span className={"typo-caption1-medium rounded-small px-2 py-1 " + tones[tone]}>{label}</span>
  );
}

export function AdminRows({ rows }: { rows: readonly [string, ReactNode][] }) {
  return (
    <dl className="typo-body2-medium flex flex-col gap-2">
      {rows.map(([label, value]) => (
        <div key={label} className="flex items-start justify-between gap-3">
          <dt className="shrink-0 text-gray-600">{label}</dt>
          <dd className="min-w-0 text-right break-words whitespace-pre-line">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function OutlineButton({
  children,
  onClick,
  danger = false,
  disabled = false,
}: {
  children: ReactNode;
  onClick: () => void;
  danger?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={
        "typo-body1-semibold rounded-medium2 h-[50px] w-full cursor-pointer border border-gray-300 disabled:cursor-not-allowed disabled:opacity-50 " +
        (danger ? "text-red-500" : "text-gray-900")
      }
    >
      {children}
    </button>
  );
}

export function AdminConfirm({
  title,
  children,
  label,
  onClose,
  onConfirm,
  notice,
  loading = false,
}: {
  title: string;
  children?: ReactNode;
  label: string;
  onClose: () => void;
  onConfirm: () => void;
  notice?: string;
  loading?: boolean;
}) {
  return (
    <MyDialog
      label={title}
      onDismiss={() => {
        if (!loading) onClose();
      }}
    >
      <div className="p-medium flex flex-col gap-4">
        <h2 className="typo-heading2-semibold text-center">{title}</h2>
        {children}
        {notice && (
          <p role="status" className="typo-body2-medium text-gray-600">
            {notice}
          </p>
        )}
        <div className="grid grid-cols-2 gap-3">
          <OutlineButton
            onClick={() => {
              if (!loading) onClose();
            }}
          >
            취소
          </OutlineButton>
          <Button loading={loading} onClick={onConfirm} className="cursor-pointer">
            {label}
          </Button>
        </div>
      </div>
    </MyDialog>
  );
}

export function formatWon(value: number) {
  return value.toLocaleString("ko-KR") + "원";
}
