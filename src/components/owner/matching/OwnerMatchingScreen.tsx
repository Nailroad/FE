"use client";

/**
 * 사장님 매칭 탭 메인 (견적 / 예약)
 * 피그마: 2차_사장님 → 매칭탭 → 견적 메인, 예약 메인
 * - 탭 / 필터는 주소(?tab=&filter=&status=)에 저장 → 새로고침, 뒤로가기 해도 유지
 * - 필터는 서버에서 걸러서 받음, 아래 "더보기"로 다음 페이지
 */

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import dropdownCheck from "@/assets/icons/dropdown-check.svg";
import switchHorizontal from "@/assets/icons/switch-horizontal.svg";
import ContentNotice from "@/components/common/ContentNotice";
import Tab from "@/components/common/Tab";
import CalendarIcon from "@/components/icons/CalendarIcon";
import NavArrowDownIcon from "@/components/icons/NavArrowDownIcon";
import { useOwnerEstimates, useOwnerReservations } from "@/hooks/useOwnerMatching";

import { QuoteImage, ReservationBadge } from "./MatchingParts";
import {
  OWNER_QUOTE_FILTERS,
  OWNER_QUOTE_STATUS_LABEL,
  OWNER_RESERVATION_FILTERS,
  type OwnerQuoteFilter,
  type OwnerReservationFilter,
  type OwnerReservationStatus,
  shortDates,
  toQuoteCard,
  toReservationCard,
} from "./ownerMatchingDisplay";

const TABS = [
  { value: "quote", label: "견적" },
  { value: "reservation", label: "예약" },
] as const;

export type OwnerMatchingTab = (typeof TABS)[number]["value"];

const BASE_PATH = "/owner/matching";

// 사장님이 처리해야 할 예약만 안내 문구
const RESERVATION_ALERTS: Partial<Record<OwnerReservationStatus, string>> = {
  approval: "고객의 예약을 승인해주세요",
  paid: "고객이 입금했습니다. 금액을 확인해주세요",
};

export default function OwnerMatchingScreen({
  tab,
  filter,
  status,
}: {
  tab: OwnerMatchingTab;
  filter: OwnerQuoteFilter;
  status: OwnerReservationFilter;
}) {
  const router = useRouter();

  return (
    <main className="bg-gray-0 flex flex-1 flex-col pt-[env(safe-area-inset-top)] [&_a[href]]:cursor-pointer [&_button:enabled]:cursor-pointer">
      <header className="px-medium flex h-14 items-center justify-between">
        <h1 className="typo-heading1-bold text-gray-900">매칭</h1>
        {/* TODO: 관리자 모드 전환 동작 정해지면 연결 */}
        <button
          type="button"
          className="typo-body2-medium text-primary-500 flex items-center gap-1"
        >
          관리자 모드
          <span className="flex size-4 items-center justify-center">
            <Image src={switchHorizontal} alt="" width={11.6667} height={13} />
          </span>
        </button>
      </header>
      <div className="px-medium flex flex-col gap-4">
        <Tab
          items={TABS}
          value={tab}
          onChange={(next) => router.replace(`${BASE_PATH}?tab=${next}`, { scroll: false })}
        />
        {tab === "quote" ? <QuoteList filter={filter} /> : <ReservationList status={status} />}
      </div>
    </main>
  );
}

/** 로딩 / 실패 / 로그인 안내 (값이 있으면 null) */
function listNotice({
  signedIn,
  sessionPending,
  pending,
  failed,
  label,
  onRetry,
}: {
  signedIn: boolean;
  sessionPending: boolean;
  pending: boolean;
  failed: boolean;
  label: string;
  onRetry: () => void;
}) {
  if (sessionPending) return <ContentNotice message="불러오는 중이에요." />;
  if (!signedIn) return <ContentNotice message="로그인이 필요해요." />;
  if (failed)
    return <ContentNotice error message={`${label}을 불러오지 못했어요.`} onRetry={onRetry} />;
  if (pending) return <ContentNotice message="불러오는 중이에요." />;
  return null;
}

function MoreButton({ pending, onClick }: { pending: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      disabled={pending}
      onClick={onClick}
      className="typo-body2-medium py-4 text-gray-600 underline disabled:no-underline"
    >
      {pending ? "불러오는 중이에요" : "더보기"}
    </button>
  );
}

function QuoteList({ filter }: { filter: OwnerQuoteFilter }) {
  const api = OWNER_QUOTE_FILTERS.find(({ value }) => value === filter)!.api;
  const { session, shop, query } = useOwnerEstimates(api);
  const quotes = query.data?.pages.flatMap((page) => page.items.map(toQuoteCard)) ?? [];
  const notice = listNotice({
    signedIn: !!session.data,
    sessionPending: session.isPending,
    pending: shop.isPending || query.isPending,
    failed: (shop.isError && !shop.data) || (query.isError && !query.data),
    label: "견적",
    onRetry: () => void (shop.isError ? shop.refetch() : query.refetch()),
  });

  return (
    <section aria-label="견적 목록" className="flex flex-col gap-4">
      <nav aria-label="견적 상태" className="flex gap-1 rounded-full border border-gray-300 p-1">
        {OWNER_QUOTE_FILTERS.map(({ value, label }) => (
          <Link
            key={value}
            href={`${BASE_PATH}?tab=quote&filter=${value}`}
            replace
            scroll={false}
            aria-current={filter === value ? "true" : undefined}
            className={`typo-body2-medium flex min-w-0 flex-1 items-center justify-center rounded-full px-2 py-1.5 whitespace-nowrap ${
              filter === value ? "text-gray-0 bg-gray-900" : "text-gray-600"
            }`}
          >
            {label}
          </Link>
        ))}
      </nav>
      {notice ??
        (quotes.length ? (
          <ul>
            {quotes.map((quote) => (
              <li key={quote.id} className="border-b border-gray-300">
                <Link
                  href={`${BASE_PATH}/quote/${quote.id}`}
                  className="flex items-center gap-4 py-4"
                >
                  <QuoteImage src={quote.image} />
                  <div className="flex min-w-0 flex-1 flex-col justify-between self-stretch">
                    <div className="flex flex-col gap-1">
                      <p
                        className={`typo-body2-semibold ${quote.status === "answered" || quote.status === "waiting" ? "text-primary-500" : "text-gray-500"}`}
                      >
                        {OWNER_QUOTE_STATUS_LABEL[quote.status]}
                      </p>
                      <p className="typo-body1-semibold text-gray-900">{quote.customer}</p>
                      <p className="typo-body2-medium flex items-center gap-1 text-gray-600">
                        <CalendarIcon className="shrink-0" />
                        <span className="truncate">{shortDates(quote.dates)}</span>
                      </p>
                    </div>
                    <p className="typo-caption1-medium text-gray-500">{quote.requestedAgo}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="typo-body2-medium py-10 text-center text-gray-500">견적이 없어요</p>
        ))}
      {query.hasNextPage && (
        <MoreButton pending={query.isFetchingNextPage} onClick={() => void query.fetchNextPage()} />
      )}
    </section>
  );
}

function ReservationList({ status }: { status: OwnerReservationFilter }) {
  const api = OWNER_RESERVATION_FILTERS.find(({ value }) => value === status)!.api;
  const { session, query } = useOwnerReservations(api);
  const reservations = (query.data?.pages.flatMap((page) => page.items) ?? [])
    .filter((item) => item.reservationId > 0 || !query.isError)
    .map(toReservationCard);
  const totalCount = query.data?.pages[0]?.totalCount;
  const notice = listNotice({
    signedIn: !!session.data,
    sessionPending: session.isPending,
    pending: query.isPending,
    failed: query.isError && reservations.length === 0,
    label: "예약",
    onRetry: () => void query.refetch(),
  });

  return (
    <section aria-label="예약 목록" className="flex flex-col gap-4 pb-4">
      <div className="flex items-center justify-between">
        <p className="typo-body2-medium text-gray-600">
          {totalCount !== undefined && `총 ${totalCount}건`}
        </p>
        <StatusDropdown value={status} />
      </div>
      {notice ??
        (reservations.length ? (
          <ul className="flex flex-col gap-3">
            {reservations.map((item) => (
              <li key={item.id}>
                <Link
                  href={`${BASE_PATH}/reservation/${item.id}`}
                  className="rounded-medium2 p-medium flex flex-col gap-2 border border-gray-200"
                >
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="typo-body1-semibold text-gray-900">{item.customer}</p>
                      <ReservationBadge status={item.status} />
                    </div>
                    {RESERVATION_ALERTS[item.status] && (
                      <p className="typo-body2-medium text-primary-500">
                        {RESERVATION_ALERTS[item.status]}
                      </p>
                    )}
                  </div>
                  <p className="typo-body2-medium text-gray-600">{item.visitAt}</p>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="typo-body2-medium py-10 text-center text-gray-500">예약이 없어요</p>
        ))}
      {query.hasNextPage && (
        <MoreButton pending={query.isFetchingNextPage} onClick={() => void query.fetchNextPage()} />
      )}
    </section>
  );
}

/** 예약 상태 필터 드롭다운 (피그마: Dropdown / Sort) */
function StatusDropdown({ value }: { value: OwnerReservationFilter }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = OWNER_RESERVATION_FILTERS.find((item) => item.value === value);

  // 바깥을 누르면 닫힘
  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="rounded-medium px-small2 py-small typo-caption1-medium flex items-center gap-1 border border-gray-200 text-gray-900"
      >
        {current?.label}
        <NavArrowDownIcon size={20} />
      </button>
      {open && (
        <ul
          role="listbox"
          aria-label="예약 상태"
          className="rounded-medium p-medium absolute top-full right-0 z-10 mt-1 flex w-[125px] flex-col gap-3 border border-gray-300 bg-white drop-shadow-[0_-2px_4px_#0000000a,0_2px_4px_#0000000a]"
        >
          {OWNER_RESERVATION_FILTERS.map((item) => {
            const selected = item.value === value;
            return (
              <li key={item.value} role="option" aria-selected={selected}>
                <Link
                  href={`${BASE_PATH}?tab=reservation&status=${item.value}`}
                  replace
                  scroll={false}
                  onClick={() => setOpen(false)}
                  className={`flex h-[19px] items-center justify-between ${
                    selected
                      ? "typo-caption1-semibold text-gray-900"
                      : "typo-caption1-medium text-gray-600"
                  }`}
                >
                  {item.label}
                  {selected && <Image src={dropdownCheck} alt="" width={19} height={19} />}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
