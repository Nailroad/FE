"use client";

import Image, { type StaticImageData } from "next/image";
import Link from "next/link";

import CalendarIcon from "@/components/icons/CalendarIcon";
import LocationIcon from "@/components/icons/LocationIcon";
import { useReviewedTreatments } from "@/hooks/useReviewedTreatments";

import MyBackBar from "./MyBackBar";
import MyEmptyState from "./MyEmptyState";

type Treatment = {
  id: string;
  shopName: string;
  address: string;
  appointment: string;
  priceLabel: string;
  historyImage: StaticImageData;
};

const reviewButtonClass = "typo-caption1-medium shrink-0 rounded-full px-2 py-1";

export default function TreatmentHistoryScreen({ treatments }: { treatments: Treatment[] }) {
  const reviewedIds = useReviewedTreatments(treatments.map(({ id }) => id));
  const orderedTreatments = [...treatments].sort(
    (first, second) => Number(reviewedIds.has(first.id)) - Number(reviewedIds.has(second.id)),
  );

  return (
    <main className="bg-gray-0 flex flex-1 flex-col pt-[env(safe-area-inset-top)]">
      <MyBackBar title="시술 내역" href="/my" />
      {treatments.length === 0 ? (
        <MyEmptyState
          title="시술 내역이 없어요"
          description={"다양한 샵을 둘러보고\n마음에 드는 네일샵을 찜해보세요"}
          href="/shop"
          action="샵 둘러보기"
        />
      ) : (
        <ul className="px-medium gap-medium2 mt-2 flex flex-col">
          {orderedTreatments.map((treatment) => (
            <li
              key={treatment.id}
              className="rounded-medium gap-medium2 relative isolate flex border border-gray-300 p-4"
            >
              <Image
                src={treatment.historyImage}
                alt=""
                width={96}
                height={96}
                className="rounded-medium size-24 shrink-0 object-cover"
                unoptimized
              />
              <div className="flex min-w-0 flex-1 flex-col justify-center gap-1">
                <div className="flex items-start justify-between gap-1">
                  <Link
                    href={`/my/history/${treatment.id}`}
                    aria-label={`${treatment.shopName} ${treatment.appointment} 시술 내역 상세`}
                    className="typo-body2-semibold after:rounded-medium focus-visible:after:ring-primary-500 min-w-0 cursor-pointer truncate after:absolute after:inset-0 focus-visible:after:ring-2"
                  >
                    {treatment.shopName}
                  </Link>
                  {reviewedIds.has(treatment.id) ? (
                    <button
                      type="button"
                      disabled
                      className={`${reviewButtonClass} bg-gray-200 text-gray-600`}
                    >
                      작성 완료
                    </button>
                  ) : (
                    <Link
                      href={`/my/history/${treatment.id}/review`}
                      className={`${reviewButtonClass} text-gray-0 relative z-10 cursor-pointer bg-[#ed5564]`}
                    >
                      리뷰 쓰기
                    </Link>
                  )}
                </div>
                <p className="typo-caption1-medium flex items-center gap-1 text-gray-600">
                  <LocationIcon size={16} className="shrink-0" />
                  <span>{treatment.address}</span>
                </p>
                <p className="typo-caption1-medium flex items-center gap-1 text-gray-600">
                  <CalendarIcon className="shrink-0" />
                  <span>{treatment.appointment}</span>
                </p>
                <p className="typo-body2-medium">{treatment.priceLabel}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
