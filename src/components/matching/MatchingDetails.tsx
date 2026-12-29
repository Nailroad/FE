"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import Button from "@/components/common/Button";
import CalendarIcon from "@/components/icons/CalendarIcon";
import ClockIcon from "@/components/icons/ClockIcon";
import NavArrowDownIcon from "@/components/icons/NavArrowDownIcon";
import ProfileIcon from "@/components/icons/ProfileIcon";
import BottomActionBar from "@/components/quote/BottomActionBar";
import InfoCard from "@/components/quote/confirm/InfoCard";
import { preferredScheduleLabels } from "@/components/quote/schedule/preferredSlots";
import { useCustomerEstimate } from "@/hooks/useCustomerEstimates";
import { useReservationActions } from "@/hooks/useReservations";
import type { CreateReservationRequest } from "@/types/reservation";

import {
  answerLabel,
  estimateLabels,
  proposalDays,
  quoteBackHref,
  reservationStart,
} from "./estimatePresentation";
import { formatWon, MatchingCardContent } from "./MatchingCards";
import { DesignDetails, DetailHeading, DetailLayout } from "./MatchingDetailLayout";
import MatchingQueryState from "./MatchingQueryState";
import { displayDay } from "./reservationPresentation";

const quoteHref = "/matching?filter=received";

export function QuoteDetails({ estimateId }: { estimateId: number }) {
  const { session, query } = useCustomerEstimate(estimateId);
  const estimate = session.isSuccess ? query.data : undefined;
  const area = [estimate?.location, estimate?.radiusKm && `반경 ${estimate.radiusKm}km`]
    .filter(Boolean)
    .join(" · ");

  return (
    <DetailLayout title="견적 상세" back={estimate ? quoteBackHref(estimate.status) : "/matching"}>
      <MatchingQueryState session={session} queries={[query]} label="견적 상세" />
      {estimate && (
        <div className="px-medium flex flex-col gap-3 pb-10">
          <DetailHeading
            title={estimateLabels[estimate.status]}
            description={
              estimate.status === "REQUESTED"
                ? "요청한 샵에서 견적을 받길 기다리는 중이에요"
                : undefined
            }
          />
          {estimate.status !== "ARRIVED" && (
            <DesignDetails imageUrl={estimate.imageUrl} design={estimate} />
          )}
          {estimate.status !== "ARRIVED" && (
            <InfoCard
              title="견적 요청 정보"
              rows={[
                {
                  label: "요청 방식",
                  value: estimate.requestType === "SINGLE" ? "지정샵 요청" : "여러 샵에 요청",
                },
                { label: "요청 지역", value: estimate.shopName ?? (area || "정보 없음") },
                {
                  label: "희망 일정",
                  value: preferredScheduleLabels(estimate.preferredSlots).join("\n") || "일정 미정",
                  multiline: true,
                },
              ]}
            />
          )}
          {estimate.answers.length > 0 && (
            <ul className="flex flex-col gap-3">
              {estimate.answers.map((answer) => (
                <li key={answer.estimateResponseId}>
                  <Link
                    href={`/matching/offer/${estimateId}-${answer.estimateResponseId}`}
                    className="rounded-medium flex items-center gap-4 border border-gray-300 p-4"
                  >
                    <MatchingCardContent
                      image={answer.shopImageUrl}
                      title={answer.shopName}
                      location={answerLabel(answer)}
                      price={answer.proposal?.price}
                    />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </DetailLayout>
  );
}

export function OfferDetails({
  estimateId,
  responseId,
}: {
  estimateId: number;
  responseId: number;
}) {
  const router = useRouter();
  const { session, query } = useCustomerEstimate(estimateId);
  const estimate = session.isSuccess ? query.data : undefined;
  const offer = estimate?.answers.find(
    ({ estimateResponseId }) => estimateResponseId === responseId,
  );
  const proposal = offer?.proposal;
  const [opened, setOpened] = useState<string | null | undefined>(undefined);
  const [selected, setSelected] = useState<CreateReservationRequest | null>(null);
  const { create } = useReservationActions();

  const canBook = estimate?.status === "ARRIVED" && offer?.status === "PROPOSED";
  const schedules = canBook
    ? (proposal?.schedules.filter(({ startTimes }) => startTimes.length) ?? [])
    : [];
  const days = proposalDays(schedules);
  const selectedAvailable = schedules.some(
    (schedule) =>
      schedule.estimateScheduleId === selected?.estimateScheduleId &&
      schedule.startTimes.some((time) => reservationStart(schedule, time) === selected.startsAt),
  );

  function submitReservation() {
    if (!selected || !selectedAvailable || create.isPending) return;
    create.mutate(selected, {
      onSuccess: ({ result }) => router.replace(`/matching/reservation/${result.reservationId}`),
    });
  }

  return (
    <DetailLayout title="견적 상세" back={estimate ? `/matching/quote/${estimateId}` : quoteHref}>
      <MatchingQueryState session={session} queries={[query]} label="샵 견적" />
      {estimate && !offer && <p className="p-medium text-gray-600">샵 견적을 찾을 수 없어요.</p>}
      {offer && (
        <>
          <div className="px-medium flex flex-1 flex-col gap-3 pt-4">
            <Link
              href={`/shop/${offer.shopId}`}
              className="rounded-medium flex items-center gap-3 border border-gray-300 p-4"
            >
              <MatchingCardContent
                image={offer.shopImageUrl}
                title={offer.shopName}
                location={answerLabel(offer)}
                price={proposal?.price}
              />
            </Link>
            {offer.declineReason && (
              <InfoCard
                title="거절 사유"
                rows={[{ label: "샵 답변", value: offer.declineReason }]}
              />
            )}
            {proposal && (
              <>
                <div className="rounded-medium grid grid-cols-2 items-center bg-gray-50 p-4 text-center">
                  <div>
                    <p className="typo-body2-medium">예상 가격</p>
                    <p className="typo-heading1-semibold mt-2">{formatWon(proposal.price)}</p>
                    {proposal.firstVisitPrice != null && (
                      <p className="typo-caption1-medium text-primary-500">
                        첫 방문 예상가 {formatWon(proposal.firstVisitPrice)}
                      </p>
                    )}
                  </div>
                  <div className="border-l border-gray-300">
                    <p className="typo-body2-medium">예상 소요시간</p>
                    <p className="typo-heading1-semibold mt-2 flex items-center justify-center gap-2">
                      <ClockIcon />약 {proposal.durationMinutes}분
                    </p>
                  </div>
                </div>
                <section aria-label="예약가능 시간" className="mt-2 flex flex-col gap-2">
                  <h2 className="typo-body1-semibold">예약가능 시간</h2>
                  {schedules.length === 0 && (
                    <p className="typo-body2-medium text-gray-600">예약할 수 있는 시간이 없어요.</p>
                  )}
                  {days.map(({ date, designerName, slots }) => {
                    const isOpen = (opened === undefined ? days[0].date : opened) === date;
                    const selectedOnDay = slots.some(
                      (slot) => slot.estimateScheduleId === selected?.estimateScheduleId,
                    );
                    return (
                      <div key={date} className="rounded-medium border border-gray-300 px-3">
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={`matching-times-${date}`}
                          onClick={() => setOpened(isOpen ? null : date)}
                          className="typo-body1-medium flex h-12 w-full cursor-pointer items-center gap-2"
                        >
                          <CalendarIcon size={24} />
                          {displayDay(date)}
                          {selectedOnDay && selected && (
                            <span className="typo-caption1-medium text-primary-500">
                              {selected.startsAt.slice(11, 16)}
                            </span>
                          )}
                          <NavArrowDownIcon className={`ml-auto ${isOpen ? "rotate-180" : ""}`} />
                        </button>
                        <div
                          id={`matching-times-${date}`}
                          hidden={!isOpen}
                          className="border-t border-gray-200 py-3"
                        >
                          {designerName && (
                            <p className="typo-body2-medium mb-2 flex items-center gap-3">
                              <ProfileIcon />
                              디자이너 {designerName}
                            </p>
                          )}
                          <div className="flex flex-wrap items-center gap-1">
                            <ClockIcon size={20} className="mr-2" />
                            {slots.flatMap((schedule) =>
                              schedule.startTimes.map((time) => {
                                const id = schedule.estimateScheduleId;
                                const startsAt = reservationStart(schedule, time);
                                const active =
                                  selected?.estimateScheduleId === id &&
                                  selected.startsAt === startsAt;
                                return (
                                  <button
                                    key={`${id}-${time}`}
                                    type="button"
                                    aria-pressed={active}
                                    disabled={create.isPending}
                                    onClick={() => {
                                      setSelected({ estimateScheduleId: id, startsAt });
                                      create.reset();
                                    }}
                                    className={`rounded-medium typo-body2-medium min-h-8 cursor-pointer border px-3 ${active ? "border-primary-500 bg-[#fff3f5]" : "border-transparent bg-gray-100"}`}
                                  >
                                    {time.slice(0, 5)}
                                  </button>
                                );
                              }),
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </section>
                {proposal.shopNote && (
                  <InfoCard
                    title="추가 안내사항"
                    rows={[{ label: "샵 안내", value: proposal.shopNote }]}
                  />
                )}
              </>
            )}
          </div>
          {schedules.length > 0 && (
            <BottomActionBar>
              {create.error && (
                <p role="alert" className="typo-body2-medium mb-2 text-red-500">
                  {create.error.message}
                </p>
              )}
              <Button
                onClick={submitReservation}
                loading={create.isPending}
                disabled={!selectedAvailable || create.isSuccess}
                className="cursor-pointer"
              >
                이 샵으로 예약하기
              </Button>
            </BottomActionBar>
          )}
        </>
      )}
    </DetailLayout>
  );
}
