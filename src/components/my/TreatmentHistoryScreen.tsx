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
  const items = query.data?.pages.flatMap((page) => page.items) ?? [];
  const treatments = [
    ...items.filter((item) => !(item.status === "COMPLETED" && item.isReviewed)),
    ...items.filter((item) => item.status === "COMPLETED" && item.isReviewed),
  ];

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
                <li
                  key={treatment.reservationId}
                  className="rounded-medium flex items-start gap-2 border border-gray-300 p-4"
                >
                  <Link
                    href={`/my/history/${treatment.reservationId}`}
                    className="gap-medium2 flex min-w-0 flex-1 cursor-pointer items-center"
                  >
                    <MatchingCardContent
                      image={treatment.imageUrl}
                      title={treatment.shopName}
                      location={treatment.shopAddress}
                      date={day}
                      time={time}
                      price={treatment.price}
                    />
                  </Link>
                  {treatment.status === "COMPLETED" ? (
                    treatment.isReviewed ? (
                      <button
                        type="button"
                        disabled
                        className="rounded-small typo-caption1-medium flex h-[25px] w-[60px] shrink-0 items-center justify-center bg-gray-200 text-gray-500"
                      >
                        작성 완료
                      </button>
                    ) : (
                      <Link
                        href={"/my/history/" + treatment.reservationId + "/review"}
                        className="rounded-small typo-caption1-medium border-primary-500 text-primary-500 flex h-[25px] w-[60px] shrink-0 cursor-pointer items-center justify-center border"
                      >
                        리뷰 쓰기
                      </Link>
                    )
                  ) : (
                    <span className="typo-caption1-medium self-start rounded-full bg-gray-100 px-2 py-1 text-gray-600">
                      {reservationLabels[treatment.status]}
                    </span>
                  )}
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
