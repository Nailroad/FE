"use client";

/**
 * 견적 상세: 응답 대기면 견적 응답 작성, 응답했으면 견적 응답 완료
 * 피그마: 2차_사장님 → 매칭탭 → 견적 응답 작성, 견적 응답 완료
 * TODO: 견적 응답 / 시술 불가 API 생기면 연결 (지금은 화면 안에서만 상태 변경)
 */

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import Button from "@/components/common/Button";
import NavArrowBackIcon from "@/components/icons/NavArrowBackIcon";
import {
  formatDuration,
  formatHours,
  formatWon,
  OWNER_DESIGNERS,
  type OwnerQuote,
  type OwnerQuoteResponse,
  type OwnerSchedule,
} from "@/mocks/owner/matching";

import {
  CustomerRequestCard,
  DetailHeader,
  Divider,
  InfoRow,
  InfoSection,
  NoteSection,
} from "./MatchingParts";
import OwnerScheduleCard from "./OwnerScheduleCard";
import { DurationSheet, QuoteSentDialog, RejectSheet } from "./QuoteSheets";

const LIST_HREF = "/owner/matching?tab=quote";

const CLOSED_TEXT = {
  expired: { title: "견적 만료", description: "응답 기간이 지나 견적이 만료되었어요" },
  rejected: { title: "시술 불가", description: "시술 불가로 응답한 견적이에요" },
};

export default function QuoteResponseScreen({ quote }: { quote: OwnerQuote }) {
  const [response, setResponse] = useState(quote.response);
  const [sentDialog, setSentDialog] = useState(false);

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
      onSubmit={(value) => {
        setResponse(value);
        setSentDialog(true);
      }}
    />
  );
}

function QuoteResponseForm({
  quote,
  onSubmit,
}: {
  quote: OwnerQuote;
  onSubmit: (response: OwnerQuoteResponse) => void;
}) {
  const router = useRouter();
  const [price, setPrice] = useState("");
  const [duration, setDuration] = useState(0);
  const [schedules, setSchedules] = useState<OwnerSchedule[]>(() =>
    quote.dates.map((date) => ({ date, time: "any", hours: [], designer: null })),
  );
  const [sheet, setSheet] = useState<"duration" | "reject" | null>(null);

  // 디자이너까지 고른 날짜만 보냄 (시간 지정이면 시간도 골라야 함)
  const filledSchedules = schedules.filter(
    ({ time, hours, designer }) => designer && (time === "any" || hours.length),
  );
  const priceNumber = Number(price.replaceAll(",", ""));
  const canSubmit = priceNumber > 0 && duration > 0 && filledSchedules.length > 0;

  return (
    <main className="bg-gray-0 flex min-h-dvh flex-col pt-[env(safe-area-inset-top)] [&_button:enabled]:cursor-pointer">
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
          dates={quote.dates.map((date) => date.replace(/\s*\(.\)$/, ""))}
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
          {schedules.map((schedule, index) => (
            <OwnerScheduleCard
              key={schedule.date}
              schedule={schedule}
              designers={OWNER_DESIGNERS}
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

      <div className="px-medium bg-gray-0 sticky bottom-0 mt-auto flex gap-3 pt-2 pb-[max(34px,env(safe-area-inset-bottom))]">
        <button
          type="button"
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
        onSubmit={() => {
          // TODO: 시술 불가 API 연결 (사유 전달)
          setSheet(null);
          router.replace("/owner/matching?tab=quote&filter=closed");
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
    <main className="bg-gray-0 flex min-h-dvh flex-col gap-6 pt-[env(safe-area-inset-top)] pb-[max(34px,env(safe-area-inset-bottom))]">
      <DetailHeader backHref={LIST_HREF} title={title} description={description} />
      <div className="px-medium flex flex-col gap-5">
        <CustomerRequestCard
          image={quote.image}
          customer={quote.customer}
          extension={quote.extension}
          removal={quote.removal}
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
                      schedule.date,
                      schedule.time === "any" ? "시간무관" : formatHours(schedule.hours),
                      schedule.designer,
                    ].join(" · ")}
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
