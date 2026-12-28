/**
 * 사장님 매칭 화면 공통 조각 (고객 요청 카드, 정보 행, 참고사항, 상태 뱃지, 토스트)
 * 피그마: 2차_사장님 → 매칭탭
 */

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import NavArrowBackIcon from "@/components/icons/NavArrowBackIcon";

import type { OwnerReservationStatus } from "./ownerMatchingDisplay";

/** 상세 화면 상단: 뒤로가기 + 제목 / 설명 */
export function DetailHeader({
  backHref,
  title,
  description,
  children,
}: {
  backHref: string;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div>
      <header className="px-medium flex h-14 items-center">
        <Link
          href={backHref}
          aria-label="이전 화면"
          className="flex size-6 items-center justify-center"
        >
          <NavArrowBackIcon />
        </Link>
      </header>
      <div className="px-medium flex flex-col gap-1">
        <h1 className="typo-heading1-semibold text-gray-900">{title}</h1>
        <p className="typo-body1-medium text-gray-600">{description}</p>
        {children}
      </div>
    </div>
  );
}

/** 고객 요청 카드: 사진 + 고객 이름 / 연장·제거 여부 (+ 희망 날짜) */
export function CustomerRequestCard({
  image,
  customer,
  extension,
  removal,
  dates,
}: {
  image: string | null;
  customer?: string;
  extension: string;
  removal: string;
  dates?: string[];
}) {
  return (
    <div className="rounded-medium p-medium flex items-center gap-4 border border-gray-300">
      <QuoteImage src={image} />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        {customer && <p className="typo-body1-semibold text-gray-900">{customer}</p>}
        <dl className="typo-body2-medium flex flex-col gap-2">
          <CardRow label="연장 여부" value={extension} />
          <CardRow label="제거 여부" value={removal} />
          {dates && (
            <div className="flex gap-2">
              <dt className="shrink-0 text-gray-600">희망 날짜</dt>
              {/* 날짜 중간에서 줄이 끊기지 않게 날짜 단위로 묶음 */}
              <dd className="text-gray-900">
                {dates.map((date, i) => (
                  <span key={date} className="whitespace-nowrap">
                    {date}
                    {i < dates.length - 1 && ", "}
                  </span>
                ))}
              </dd>
            </div>
          )}
        </dl>
      </div>
    </div>
  );
}

/** 고객이 보낸 견적 사진 (없으면 회색 칸) */
export function QuoteImage({ src }: { src: string | null }) {
  return src ? (
    <Image
      src={src}
      alt=""
      width={96}
      height={96}
      unoptimized
      className="rounded-medium size-24 shrink-0 object-cover"
    />
  ) : (
    <span aria-hidden="true" className="rounded-medium size-24 shrink-0 bg-gray-100" />
  );
}

function CardRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-2">
      <dt className="text-gray-600">{label}</dt>
      <dd className="typo-body2-semibold text-gray-900">{value}</dd>
    </div>
  );
}

/** 정보 묶음: 제목 + 라벨/값 행들 */
export function InfoSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="typo-body1-semibold text-gray-900">{title}</h2>
      <dl className="typo-body2-medium flex flex-col gap-2">{children}</dl>
    </section>
  );
}

export function InfoRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start gap-4">
      <dt className="w-[79px] shrink-0 text-gray-600">{label}</dt>
      <dd className="text-gray-900">{children}</dd>
    </div>
  );
}

export function Divider() {
  return <hr className="border-gray-200" />;
}

/** 고객이 적은 시술 참고사항 (읽기 전용) */
export function NoteSection({ note, muted = false }: { note: string; muted?: boolean }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="typo-body1-semibold text-gray-900">시술 참고사항</h2>
      <p
        className={`rounded-medium p-medium typo-body2-medium bg-gray-50 ${muted ? "text-gray-500" : "text-gray-600"}`}
      >
        {note}
      </p>
    </section>
  );
}

// 피그마 뱃지 색 (노랑 / 초록은 디자인 토큰에 없어서 hex 그대로)
const BADGE_STYLES: Record<OwnerReservationStatus, { label: string; className: string }> = {
  approval: { label: "승인 대기", className: "bg-[#f8efdb] text-[#ad6800]" },
  deposit: { label: "입금 대기", className: "bg-gray-200 text-gray-600" },
  paid: { label: "입금 대기", className: "bg-gray-200 text-gray-600" },
  confirmed: { label: "예약 확정", className: "bg-[#e0f1df] text-[#008416]" },
  cancelled: { label: "예약 취소", className: "bg-red-100 text-red-500" },
};

export function ReservationBadge({ status }: { status: OwnerReservationStatus }) {
  const { label, className } = BADGE_STYLES[status];
  return (
    <span className={`rounded-small typo-caption1-medium shrink-0 px-2 py-1 ${className}`}>
      {label}
    </span>
  );
}

/** 하단 버튼 위에 잠깐 뜨는 안내 */
export function Toast({ message }: { message: string | null }) {
  return (
    <div role="status" className="pointer-events-none flex justify-center">
      {message && (
        <p className="rounded-medium typo-body2-medium bg-gray-800 px-4 py-2.5 text-white">
          {message}
        </p>
      )}
    </div>
  );
}
