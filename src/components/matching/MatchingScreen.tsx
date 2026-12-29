"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

import ContentNotice from "@/components/common/ContentNotice";
import Tab from "@/components/common/Tab";
import ArrowRightIcon from "@/components/icons/ArrowRightIcon";
import { useAuthSession } from "@/hooks/useAuthSession";
import { useCustomerEstimates } from "@/hooks/useCustomerEstimates";
import { useCurrentReservation, usePastReservations } from "@/hooks/useReservations";
import requestImage from "@/mocks/matching/request-design.png";
import { readMatchingMode, saveMatchingMode } from "@/utils/matchingMode";

import { estimateLabels, QUOTE_FILTERS, type QuoteFilter } from "./estimatePresentation";
import { DepositCard, MatchingCardContent, ReservationProgress } from "./MatchingCards";
import MatchingModeSwitch from "./MatchingModeSwitch";
import MatchingQueryState, { LoadMore } from "./MatchingQueryState";
import {
  displayDay,
  displayReservationTime,
  reservationLabels,
  reservationMessages,
  reservationStep,
} from "./reservationPresentation";

const tabs = [
  { value: "quote", label: "견적" },
  { value: "reservation", label: "예약" },
] as const;

export default function MatchingScreen({
  tab,
  filter,
  explicitCustomer,
}: {
  tab: (typeof tabs)[number]["value"];
  filter: QuoteFilter;
  explicitCustomer: boolean;
}) {
  const router = useRouter();
  const session = useAuthSession();
  const user = session.data?.user;
  const ownerId = user?.accountType === "SHOP_OWNER" ? user.userId : undefined;
  const redirectToOwner =
    ownerId !== undefined && !explicitCustomer && readMatchingMode(ownerId) === "owner";

  useEffect(() => {
    if (ownerId === undefined || !session.isSuccess) return;
    if (redirectToOwner) router.replace("/owner/matching");
    else if (explicitCustomer) saveMatchingMode(ownerId, "customer");
  }, [explicitCustomer, ownerId, redirectToOwner, router, session.isSuccess]);

  if (session.isError) {
    return (
      <ContentNotice
        error
        message="계정 정보를 확인하지 못했어요."
        onRetry={() => void session.refetch()}
      />
    );
  }

  if (session.isPending || redirectToOwner)
    return <ContentNotice loading message="불러오는 중이에요." />;

  return (
    <main className="bg-gray-0 flex flex-1 flex-col [&_a[href]]:cursor-pointer [&_button:enabled]:cursor-pointer">
      <div className="pwa-header-slot">
        <header className="px-medium flex h-14 items-center justify-between">
          <h1 className="typo-heading1-bold">매칭</h1>
          {ownerId !== undefined && (
            <MatchingModeSwitch mode="customer" userId={ownerId} tab={tab} />
          )}
        </header>
      </div>
      <div className="px-medium border-b border-gray-200">
        <Tab
          items={tabs}
          value={tab}
          onChange={(next) => router.replace(`/matching?tab=${next}`, { scroll: false })}
        />
      </div>
      {tab === "quote" ? <EstimateList filter={filter} /> : <ReservationList />}
    </main>
  );
}

function EstimateList({ filter }: { filter: QuoteFilter }) {
  const { session, query } = useCustomerEstimates(filter.apiStatus);
  const items = query.data?.pages.flatMap((page) => page.items) ?? [];

  return (
    <section aria-label="견적 목록" className="px-medium flex flex-col gap-4 pt-4">
      <nav aria-label="견적 상태" className="flex rounded-full border border-gray-300 p-1">
        {QUOTE_FILTERS.map(({ value, label }) => (
          <Link
            key={value}
            href={`/matching?filter=${value}`}
            replace
            scroll={false}
            aria-current={filter.value === value ? "true" : undefined}
            className={`typo-body2-medium flex min-h-8 min-w-0 flex-1 items-center justify-center rounded-full px-1 text-center whitespace-nowrap ${filter.value === value ? "text-gray-0 bg-gray-900" : "text-gray-600"}`}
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
          {["translate-x-7 rotate-[24deg]", "translate-x-3 rotate-[12deg]", "-rotate-[14deg]"].map(
            (transform) => (
              <Image
                key={transform}
                src={requestImage}
                alt=""
                width={72}
                height={72}
                className={`rounded-medium absolute top-1 size-[70px] border-2 border-white object-cover ${transform}`}
              />
            ),
          )}
        </span>
      </Link>
      <MatchingQueryState session={session} queries={[query]} label="견적 목록" />
      {session.isSuccess &&
        query.data &&
        (items.length === 0 ? (
          <p className="typo-body2-medium py-8 text-center text-gray-600">
            해당하는 견적이 없어요.
          </p>
        ) : (
          <ul className="divide-y divide-gray-300">
            {items.map((item) => (
              <li key={item.estimateId}>
                <Link
                  className="flex items-center gap-4 py-4"
                  href={`/matching/quote/${item.estimateId}`}
                >
                  <MatchingCardContent
                    image={item.imageUrl}
                    title={estimateLabels[item.status]}
                    location={item.shopName ?? item.location}
                    date={item.preferredDates.map(displayDay).join(", ")}
                    highlight
                  />
                </Link>
              </li>
            ))}
          </ul>
        ))}
      {session.isSuccess && query.hasNextPage && (
        <LoadMore
          pending={query.isFetchingNextPage}
          failed={query.isFetchNextPageError}
          onClick={() => void query.fetchNextPage()}
        />
      )}
    </section>
  );
}

function ReservationList() {
  const { session, query: currentQuery } = useCurrentReservation();
  const { query: pastQuery } = usePastReservations();
  const current = currentQuery.data;
  const past = pastQuery.data?.pages.flatMap((page) => page.items) ?? [];

  if (!session.isSuccess || !session.data || current === undefined || !pastQuery.data) {
    return (
      <section aria-label="예약 목록" className="flex flex-1 flex-col bg-gray-50">
        <MatchingQueryState
          session={session}
          queries={[currentQuery, pastQuery]}
          label="예약 목록"
        />
      </section>
    );
  }

  const step = current && reservationStep(current.status);
  const currentTime = current && displayReservationTime(current.startsAt);

  return (
    // 회색 배경을 GNB 아래까지 (탭 레이아웃의 하단 여백만큼 내려서 채우고, 내용은 GNB에 안 가리게)
    <section
      aria-label="예약 목록"
      className="px-medium -mb-[calc(76px+max(34px,env(safe-area-inset-bottom)))] flex flex-1 flex-col gap-3 bg-gray-50 pt-4 pb-[calc(76px+max(34px,env(safe-area-inset-bottom))+16px)]"
    >
      {!current && past.length === 0 && (
        <div className="flex h-[min(508px,calc(100dvh-200px))] flex-col items-center justify-center gap-4 text-center">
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
      )}
      {current && currentTime && (
        <article className="rounded-medium bg-gray-0 flex flex-col gap-4 border border-gray-200 p-4">
          <div className="flex flex-col gap-1">
            <h2 className="typo-heading2-semibold">{reservationLabels[current.status]}</h2>
            <p className="typo-body2-medium text-gray-600">{reservationMessages[current.status]}</p>
          </div>
          {step && <ReservationProgress status={step} />}
          {current.status === "DEPOSIT_PENDING" && current.deposit && (
            <DepositCard deposit={current.deposit} />
          )}
          {current.status === "CONFIRMED" && (
            <p className="rounded-medium typo-body2-medium bg-gray-100 p-4">
              <span className="mr-2 text-gray-600">방문 예정일</span>
              {currentTime.day} {currentTime.time}
            </p>
          )}
          <Link
            href={`/matching/reservation/${current.reservationId}`}
            className="flex items-center gap-4"
          >
            <MatchingCardContent
              image={current.imageUrl}
              title={current.shopName}
              date={currentTime.day}
              time={
                currentTime.time
                  ? `${currentTime.time} (${current.durationMinutes}분 예상)`
                  : undefined
              }
            />
          </Link>
        </article>
      )}
      {past.length > 0 && (
        <>
          <h2 className="typo-body2-semibold">지난 예약</h2>
          <ul className="flex flex-col gap-2">
            {past.map((item) => {
              const { day, time } = displayReservationTime(item.startsAt);
              return (
                <li key={item.reservationId}>
                  <Link
                    href={`/matching/history/${item.reservationId}`}
                    className="rounded-medium bg-gray-0 flex items-center gap-4 border border-gray-200 p-4"
                  >
                    <MatchingCardContent
                      image={item.imageUrl}
                      title={`${item.shopName} · ${reservationLabels[item.status]}`}
                      location={item.shopAddress}
                      date={day}
                      time={time}
                      price={item.price}
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </>
      )}
      {pastQuery.hasNextPage && (
        <LoadMore
          pending={pastQuery.isFetchingNextPage}
          failed={pastQuery.isFetchNextPageError}
          onClick={() => void pastQuery.fetchNextPage()}
        />
      )}
    </section>
  );
}
