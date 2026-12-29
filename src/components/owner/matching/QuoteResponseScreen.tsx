"use client";

/**
 * 견적 상세: 응답 대기면 견적 응답 작성, 응답했으면 견적 응답 완료
 * 피그마: 2차_사장님 → 매칭탭 → 견적 응답 작성, 견적 응답 완료
 * - 견적 전달 (POST …/proposal) / 시술 불가 (POST …/decline)
 * - 가능 디자이너는 내 샵 조회의 디자이너 목록, 오늘 · 지난 날짜는 보낼 수 없어서 뺌
 */

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import Button from "@/components/common/Button";
import ContentNotice from "@/components/common/ContentNotice";
import NavArrowBackIcon from "@/components/icons/NavArrowBackIcon";
import {
  isBusinessDayOpen,
  ownerAvailableTimeCells,
  proposalFitsDuration,
  type ShopAvailability,
} from "@/components/quote/schedule/availability";
import { preferredSlotsForSchedule } from "@/components/quote/schedule/preferredSlots";
import { useOwnerEstimate, useOwnerEstimateAction } from "@/hooks/useOwnerMatching";
import { useShopDetail } from "@/hooks/useShopDetail";

import {
  CustomerRequestCard,
  DetailHeader,
  Divider,
  InfoRow,
  InfoSection,
  NoteSection,
} from "./MatchingParts";
import {
  dayLabel,
  formatDuration,
  formatHours,
  formatWon,
  type OwnerQuote,
  type OwnerQuoteResponse,
  type OwnerSchedule,
  todayKst,
  toProposalRequest,
  toQuote,
} from "./ownerMatchingDisplay";
import OwnerScheduleCard from "./OwnerScheduleCard";
import { DurationSheet, QuoteSentDialog, RejectSheet } from "./QuoteSheets";

const LIST_HREF = "/owner/matching?tab=quote";

const CLOSED_TEXT = {
  expired: { title: "견적 만료", description: "응답 기간이 지나 견적이 만료되었어요" },
  rejected: { title: "시술 불가", description: "시술 불가로 응답한 견적이에요" },
};

type Designer = { id: number; name: string };

export default function QuoteResponseScreen({ quoteId }: { quoteId: number }) {
  const { session, shop, query } = useOwnerEstimate(quoteId);
  const waiting = query.data?.status === "PENDING";
  const shopDetail = useShopDetail(waiting ? (shop.data?.shopId ?? 0) : 0);

  const notice = (message: string, onRetry?: () => void, loading = false) => (
    <main className="bg-gray-0 flex min-h-[var(--app-height)] flex-col justify-center">
      <ContentNotice message={message} onRetry={onRetry} error={!!onRetry} loading={loading} />
    </main>
  );

  if (session.isPending) return notice("불러오는 중이에요.", undefined, true);
  if (!session.data) return notice("로그인이 필요해요.");
  if (shop.isPending || (query.isPending && !query.isError))
    return notice("불러오는 중이에요.", undefined, true);
  if (!shop.data) return notice("샵 정보를 불러오지 못했어요.", () => void shop.refetch());
  if (!query.data) return notice("견적을 불러오지 못했어요.", () => void query.refetch());
  if (waiting && shopDetail.isPending) return notice("불러오는 중이에요.", undefined, true);
  if (waiting && !shopDetail.data)
    return notice("샵 영업시간을 불러오지 못했어요.", () => void shopDetail.refetch());

  return (
    <QuoteDetail
      quote={toQuote(query.data)}
      shopId={shop.data.shopId}
      businessHours={shopDetail.data?.businessHours ?? {}}
      designers={(shop.data.designers ?? []).map(({ designerId, name }) => ({
        id: designerId,
        name,
      }))}
    />
  );
}

function QuoteDetail({
  quote,
  shopId,
  designers,
  businessHours,
}: {
  quote: OwnerQuote;
  shopId: number;
  designers: Designer[];
  businessHours: ShopAvailability["businessHours"];
}) {
  const router = useRouter();
  const action = useOwnerEstimateAction(shopId, quote.id);
  const [sent, setSent] = useState<OwnerQuoteResponse>();
  const [sentDialog, setSentDialog] = useState(false);
  const response = quote.response ?? sent;

  if (quote.status === "expired" || quote.status === "rejected") {
    return <QuoteSummary quote={quote} {...CLOSED_TEXT[quote.status]} />;
  }
  if (response) {
    return (
      <>
        <QuoteSummary
          quote={quote}
          response={response}
          title="견적 응답 완료"
          description="고객에게 견적을 전달했어요"
        />
        {sentDialog && <QuoteSentDialog onClose={() => setSentDialog(false)} />}
      </>
    );
  }
  return (
    <QuoteResponseForm
      quote={quote}
      designers={designers}
      businessHours={businessHours}
      pending={action.isPending}
      error={action.error?.message}
      onSubmit={(value) =>
        action.mutate(
          { type: "propose", body: toProposalRequest(value) },
          {
            onSuccess: () => {
              setSent(value);
              setSentDialog(true);
            },
          },
        )
      }
      onReject={(reason) =>
        action.mutate(
          { type: "decline", reason },
          { onSuccess: () => router.replace("/owner/matching?tab=quote&filter=closed") },
        )
      }
    />
  );
}

function QuoteResponseForm({
  quote,
  designers,
  businessHours,
  pending,
  error,
  onSubmit,
  onReject,
}: {
  quote: OwnerQuote;
  designers: Designer[];
  businessHours: ShopAvailability["businessHours"];
  pending: boolean;
  error?: string;
  onSubmit: (response: OwnerQuoteResponse) => void;
  onReject: (reason: string) => void;
}) {
  const [price, setPrice] = useState("");
  const [duration, setDuration] = useState(0);
  const allowedHours = (date: string) =>
    ownerAvailableTimeCells(date, quote.preferredSlots, businessHours);
  const allowAny = (date: string) =>
    isBusinessDayOpen(date, businessHours) &&
    quote.preferredSlots.some((slot) => slot.date === date && slot.timeType === "ANY");
  // 오늘 · 지난 날짜는 서버가 안 받음
  const [schedules, setSchedules] = useState<OwnerSchedule[]>(() => {
    const today = todayKst();
    return quote.dateValues
      .filter((date) => date > today)
      .filter((date) => allowAny(date) || allowedHours(date).length > 0)
      .map((date) => ({
        date,
        label: dayLabel(date),
        time: allowAny(date) ? "any" : "custom",
        hours: [],
        designerId: null,
      }));
  });
  const [sheet, setSheet] = useState<"duration" | "reject" | null>(null);

  // 디자이너까지 고른 날짜만 보냄 (시간 지정이면 시간도 골라야 함)
  const filledSchedules = schedules.filter(
    ({ time, hours, designerId }) => designerId !== null && (time === "any" || hours.length),
  );
  const priceNumber = Number(price.replaceAll(",", ""));
  const validSchedules = filledSchedules.every((schedule) =>
    schedule.time === "any"
      ? allowAny(schedule.date)
      : schedule.hours.every((hour) => allowedHours(schedule.date).includes(hour)),
  );
  const durationFits = proposalFitsDuration(
    filledSchedules.flatMap(preferredSlotsForSchedule),
    businessHours,
    duration,
  );
  const canSubmit =
    priceNumber > 0 &&
    duration > 0 &&
    filledSchedules.length > 0 &&
    validSchedules &&
    durationFits &&
    !pending;

  return (
    <main className="bg-gray-0 flex min-h-[var(--app-height)] flex-col [&_button:enabled]:cursor-pointer">
      <header className="px-medium flex h-14 items-center">
        <Link
          href={LIST_HREF}
          aria-label="이전 화면"
          className="flex size-6 items-center justify-center"
        >
          <NavArrowBackIcon />
        </Link>
      </header>
      <div className="px-medium flex flex-col gap-5 pb-6">
        <div className="flex flex-col gap-1">
          <h1 className="typo-title2-semibold text-black">견적 응답 작성</h1>
          <p className="typo-body1-medium text-gray-600">
            고객의 요청을 확인하고 견적을 작성해 주세요
          </p>
        </div>
        <CustomerRequestCard
          image={quote.image}
          extension={quote.extension}
          removal={quote.removal}
          preferredSchedules={quote.preferredSchedules}
        />

        <label className="flex flex-col gap-2">
          <span className="typo-body1-semibold text-gray-900">최종 제안 가격</span>
          <span className="rounded-medium p-small2 flex items-center gap-2 border border-gray-300 focus-within:border-gray-900">
            <input
              inputMode="numeric"
              value={price}
              onChange={(event) => {
                const digits = event.target.value.replace(/\D/g, "").slice(0, 8);
                setPrice(digits ? Number(digits).toLocaleString("ko-KR") : "");
              }}
              className="typo-body2-medium min-w-0 flex-1 text-right text-gray-900 outline-none"
            />
            <span className="typo-body2-medium text-gray-500">원</span>
          </span>
        </label>

        <div className="flex flex-col gap-2">
          <span className="typo-body1-semibold text-gray-900">예상 소요 시간</span>
          <div className="flex gap-2">
            {[
              { unit: "시간", value: Math.floor(duration / 60) },
              { unit: "분", value: duration % 60 },
            ].map(({ unit, value }) => (
              <button
                key={unit}
                type="button"
                aria-label={`예상 소요 ${unit} 선택`}
                onClick={() => setSheet("duration")}
                className={`rounded-medium p-small2 typo-body2-medium flex-1 border border-gray-300 text-right ${
                  duration ? "text-gray-900" : "text-gray-500"
                }`}
              >
                {duration ? value : "00"}
                {unit}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="typo-body1-semibold text-gray-900">예약가능 시간</span>
          {!schedules.length && (
            <p className="typo-body2-medium text-gray-500">보낼 수 있는 희망 날짜가 없어요</p>
          )}
          {schedules.map((schedule, index) => (
            <OwnerScheduleCard
              key={schedule.date}
              schedule={schedule}
              designers={designers}
              availableHours={allowedHours(schedule.date)}
              allowAny={allowAny(schedule.date)}
              onChange={(values) =>
                setSchedules((prev) =>
                  prev.map((item, i) => (i === index ? { ...item, ...values } : item)),
                )
              }
            />
          ))}
        </div>

        <NoteSection note={quote.note} muted />
      </div>

      <div className="px-medium bg-gray-0 sticky bottom-0 mt-auto flex flex-wrap gap-3 pt-2 pb-[max(34px,env(safe-area-inset-bottom))]">
        {duration > 0 && !durationFits && (
          <p role="alert" className="typo-caption1-medium w-full text-center text-red-500">
            각 예약 가능 시간은 예상 소요 시간 이상이어야 해요.
          </p>
        )}
        {error && (
          <p role="alert" className="typo-caption1-medium w-full text-center text-red-500">
            {error}
          </p>
        )}
        <button
          type="button"
          disabled={pending}
          onClick={() => setSheet("reject")}
          className="rounded-medium2 typo-body1-semibold flex h-[52px] flex-1 items-center justify-center border border-gray-300 bg-white text-gray-900"
        >
          시술 불가
        </button>
        <Button
          className="w-[212px]! shrink-0"
          disabled={!canSubmit}
          onClick={() => onSubmit({ price: priceNumber, duration, schedules: filledSchedules })}
        >
          견적 전달하기
        </Button>
      </div>

      <DurationSheet
        open={sheet === "duration"}
        value={duration}
        onClose={() => setSheet(null)}
        onSelect={(minutes) => {
          setDuration(minutes);
          setSheet(null);
        }}
      />
      <RejectSheet
        open={sheet === "reject"}
        onClose={() => setSheet(null)}
        onSubmit={(reason) => {
          setSheet(null);
          onReject(reason);
        }}
      />
    </main>
  );
}

/** 응답 완료 / 만료 / 거절: 읽기 전용 */
function QuoteSummary({
  quote,
  response,
  title,
  description,
}: {
  quote: OwnerQuote;
  response?: OwnerQuoteResponse;
  title: string;
  description: string;
}) {
  return (
    <main className="bg-gray-0 flex min-h-[var(--app-height)] flex-col gap-6 pb-[max(34px,env(safe-area-inset-bottom))]">
      <DetailHeader backHref={LIST_HREF} title={title} description={description} />
      <div className="px-medium flex flex-col gap-5">
        <CustomerRequestCard
          image={quote.image}
          customer={quote.customer}
          extension={quote.extension}
          removal={quote.removal}
          preferredSchedules={quote.preferredSchedules}
        />
        {response && (
          <InfoSection title="견적 응답 정보">
            <InfoRow label="최종 제안 가격">{formatWon(response.price)}</InfoRow>
            <InfoRow label="예상 소요 시간">{formatDuration(response.duration)}</InfoRow>
            <Divider />
            <InfoRow label="예약 가능 일정">
              <ul className="flex flex-col gap-2">
                {response.schedules.map((schedule) => (
                  <li key={schedule.date}>
                    {[
                      schedule.label,
                      schedule.time === "any" ? "시간무관" : formatHours(schedule),
                      schedule.designerName,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </li>
                ))}
              </ul>
            </InfoRow>
          </InfoSection>
        )}
        <NoteSection note={quote.note} />
      </div>
    </main>
  );
}
