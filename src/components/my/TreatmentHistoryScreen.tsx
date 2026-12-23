"use client";

import Link from "next/link";

import { MatchingCardContent } from "@/components/matching/MatchingCards";
import MatchingQueryState, { LoadMore } from "@/components/matching/MatchingQueryState";
import {
  displayReservationTime,
  reservationLabels,
} from "@/components/matching/reservationPresentation";
import { usePastReservations } from "@/hooks/useReservations";

import MyBackBar from "./MyBackBar";
import MyEmptyState from "./MyEmptyState";

export default function TreatmentHistoryScreen() {
  const { session, query } = usePastReservations();
  const treatments = query.data?.pages.flatMap((page) => page.items) ?? [];

  return (
    <main className="bg-gray-0 flex flex-1 flex-col pt-[env(safe-area-inset-top)]">
      <MyBackBar title="시술 내역" href="/my" />
      <MatchingQueryState session={session} queries={[query]} label="시술 내역" />
      {session.isSuccess &&
        query.data &&
        (treatments.length === 0 ? (
          <MyEmptyState
            title="시술 내역이 없어요"
            description={"다양한 샵을 둘러보고\n마음에 드는 네일샵을 찜해보세요"}
            href="/shop"
            action="샵 둘러보기"
          />
        ) : (
          <ul className="px-medium gap-medium2 mt-2 flex flex-col">
            {treatments.map((treatment) => {
              const { day, time } = displayReservationTime(treatment.startsAt);
              return (
                <li key={treatment.reservationId}>
                  <Link
                    href={`/my/history/${treatment.reservationId}`}
                    className="rounded-medium gap-medium2 flex cursor-pointer items-center border border-gray-300 p-4"
                  >
                    <MatchingCardContent
                      image={treatment.imageUrl}
                      title={treatment.shopName}
                      location={treatment.shopAddress}
                      date={day}
                      time={time}
                      price={treatment.price}
                    />
                    <span className="typo-caption1-medium self-start rounded-full bg-gray-100 px-2 py-1 text-gray-600">
                      {reservationLabels[treatment.status]}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        ))}
      {session.isSuccess && query.hasNextPage && (
        <LoadMore
          pending={query.isFetchingNextPage}
          failed={query.isFetchNextPageError}
          onClick={() => void query.fetchNextPage()}
        />
      )}
    </main>
  );
}
