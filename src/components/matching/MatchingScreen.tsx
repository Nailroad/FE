"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

import Tab from "@/components/common/Tab";
import ArrowRightIcon from "@/components/icons/ArrowRightIcon";
import { useReviewedTreatments } from "@/hooks/useReviewedTreatments";
import {
  firstNail,
  mockPastTreatments,
  mockQuotes,
  QUOTE_FILTERS,
  type QuoteFilter,
  quoteFilterFor,
  quoteStatusDetails,
  requestImage,
  RESERVATION_STEPS,
} from "@/mocks/matching";

import { DepositCard, MatchingCardContent, ReservationProgress } from "./MatchingCards";
import { useMockReservations } from "./useMockReservations";

const tabs = [
  { value: "quote", label: "견적" },
  { value: "reservation", label: "예약" },
] as const;

const reviewClass = "typo-caption1-medium absolute top-4 right-4 rounded-full px-2 py-1";

export default function MatchingScreen({
  tab,
  filter,
  reservation,
}: {
  tab: (typeof tabs)[number]["value"];
  filter: QuoteFilter;
  reservation: string;
}) {
  const router = useRouter();
  const reservations = useMockReservations();
  const reservationRecords = reservation === "empty" ? [] : reservations;
  const pastTreatments = reservation === "empty" ? [] : mockPastTreatments;
  const reviewedIds = useReviewedTreatments(pastTreatments.map(({ id }) => id));
  const activeReservations = reservationRecords.filter(({ status }) => status !== "cancelled");
  const cancelledReservations = reservationRecords.filter(({ status }) => status === "cancelled");
  const newReservations = activeReservations.filter(({ id }) => id.startsWith("offer-"));
  const featuredReservation = activeReservations.find(({ id }) => id === reservation);
  const visibleReservations = newReservations.length
    ? newReservations
    : featuredReservation
      ? [featuredReservation]
      : [];
  const hasReservations =
    visibleReservations.length > 0 || pastTreatments.length > 0 || cancelledReservations.length > 0;
  const quotes = mockQuotes.filter(({ status }) => quoteFilterFor(status) === filter);
  const confirmed = reservations.filter(({ status }) => status === "confirmed");

  return (
    <main className="bg-gray-0 flex flex-1 flex-col pt-[env(safe-area-inset-top)] [&_a[href]]:cursor-pointer [&_button:enabled]:cursor-pointer">
      <header className="px-medium flex h-14 items-center">
        <h1 className="typo-heading1-bold">매칭</h1>
      </header>
      <div className="px-medium border-b border-gray-200">
        <Tab
          items={tabs}
          value={tab}
          onChange={(next) => router.replace(`/matching?tab=${next}`, { scroll: false })}
        />
      </div>
      {tab === "quote" ? (
        <section aria-label="견적 목록" className="px-medium flex flex-col gap-4 pt-4">
          <nav aria-label="견적 상태" className="flex rounded-full border border-gray-300 p-1">
            {QUOTE_FILTERS.map(({ value, label }) => (
              <Link
                key={value}
                href={`/matching?filter=${value}`}
                replace
                scroll={false}
                aria-current={filter === value ? "true" : undefined}
                className={`typo-caption1-medium sm:typo-body2-medium flex min-h-8 min-w-0 flex-1 items-center justify-center rounded-full px-1 text-center whitespace-nowrap ${filter === value ? "text-gray-0 bg-gray-900" : "text-gray-600"}`}
              >
                {label}
              </Link>
            ))}
          </nav>
          <Link
            href="/quote"
            className="rounded-large relative flex min-h-[110px] items-center overflow-hidden bg-gray-100 p-4"
          >
            <span className="typo-body1-semibold relative z-10 flex flex-col gap-3">
              <span>
                사진으로
                <br />새 견적 요청하기
              </span>
              <ArrowRightIcon />
            </span>
            <span aria-hidden="true" className="absolute right-6 h-[82px] w-[106px]">
              {[
                "translate-x-7 rotate-[24deg]",
                "translate-x-3 rotate-[12deg]",
                "-rotate-[14deg]",
              ].map((transform) => (
                <Image
                  key={transform}
                  src={requestImage}
                  alt=""
                  width={72}
                  height={72}
                  className={`rounded-medium absolute top-1 size-[70px] border-2 border-white object-cover ${transform}`}
                />
              ))}
            </span>
          </Link>
          <ul className="divide-y divide-gray-300">
            {quotes.map((quote) => (
              <li key={quote.id}>
                <Link className="flex items-center gap-4 py-4" href={`/matching/quote/${quote.id}`}>
                  <MatchingCardContent
                    image={quote.image}
                    title={quoteStatusDetails[quote.status].label}
                    location={quote.area}
                    date={quote.dates}
                    highlight
                  />
                </Link>
              </li>
            ))}
            {filter === "reserved" &&
              confirmed.map((item) => (
                <li key={item.id}>
                  <Link
                    className="flex items-center gap-4 py-4"
                    href={`/matching/reservation/${item.id}`}
                  >
                    <MatchingCardContent
                      image={firstNail}
                      title="예약 확정"
                      date={item.date}
                      time={item.time}
                      highlight
                    />
                  </Link>
                </li>
              ))}
          </ul>
        </section>
      ) : !hasReservations ? (
        <section aria-label="예약 목록" className="flex flex-1 flex-col bg-gray-50">
          <div className="px-medium flex h-[min(508px,calc(100dvh-200px))] flex-col items-center justify-center gap-4 text-center">
            <div className="flex flex-col gap-0.5">
              <h2 className="typo-body1-semibold">진행중인 예약이 없어요</h2>
              <p className="typo-body2-medium text-gray-600">
                다양한 샵을 둘러보고
                <br />
                마음에 드는 네일샵을 찜해보세요
              </p>
            </div>
            <Link
              href="/shop"
              className="rounded-medium typo-caption1-semibold bg-gray-900 px-2 py-1.5 text-gray-50"
            >
              샵 둘러보기
            </Link>
          </div>
        </section>
      ) : (
        <section
          aria-label="예약 목록"
          className="px-medium flex flex-1 flex-col gap-3 bg-gray-50 py-4"
        >
          {visibleReservations.map((item) => {
            const step = RESERVATION_STEPS.find(({ value }) => item.status === value);
            if (!step) return null;
            return (
              <article
                key={item.id}
                className="rounded-medium bg-gray-0 flex flex-col gap-4 border border-gray-200 p-4"
              >
                <div className="flex flex-col gap-1">
                  <h2 className="typo-heading2-semibold">{step.label}</h2>
                  <p className="typo-body2-medium text-gray-600">{step.message}</p>
                </div>
                <ReservationProgress status={step.value} />
                {step.value === "approved" && <DepositCard countdown />}
                {step.value === "confirmed" && (
                  <div className="rounded-medium typo-body2-medium flex gap-2 bg-gray-100 p-4">
                    <span className="text-gray-600">방문 예정일</span>
                    <span>
                      {item.date} {item.time}
                    </span>
                  </div>
                )}
                <Link href={`/matching/reservation/${item.id}`} className="flex items-center gap-4">
                  <MatchingCardContent
                    image={firstNail}
                    title={item.shop}
                    date={item.date}
                    time={`${item.time} (${item.duration}분 예상)`}
                  />
                </Link>
              </article>
            );
          })}
          <h2 className="typo-body2-semibold">지난 예약</h2>
          <ul className="flex flex-col gap-2">
            {pastTreatments.map((item) => (
              <li key={item.id}>
                <Link
                  href={`/matching/history/${item.id}`}
                  className="rounded-medium bg-gray-0 relative flex items-center gap-4 border border-gray-200 p-4"
                >
                  <MatchingCardContent
                    image={item.image}
                    title={item.shop}
                    location={item.address}
                    date={item.date}
                    time={item.time}
                    price={item.price}
                  />
                  {reviewedIds.has(item.id) && (
                    <span className={`${reviewClass} bg-gray-200 text-gray-600`}>작성 완료</span>
                  )}
                </Link>
              </li>
            ))}
            {cancelledReservations.map((item) => (
              <li key={item.id}>
                <Link
                  href={`/matching/history/${item.id}`}
                  className="rounded-medium bg-gray-0 flex items-center gap-4 border border-gray-200 p-4"
                >
                  <MatchingCardContent
                    image={firstNail}
                    title={`${item.shop} · 예약 취소`}
                    date={item.date}
                    time={item.time}
                  />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
