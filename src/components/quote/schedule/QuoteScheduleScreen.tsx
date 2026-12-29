"use client";

import { useRouter } from "next/navigation";

import Button from "@/components/common/Button";
import ContentNotice from "@/components/common/ContentNotice";
import BottomActionBar from "@/components/quote/BottomActionBar";
import { TIME_REQUIRED_MESSAGE, validateQuoteSchedule } from "@/components/quote/estimateRequest";
import { type QuoteSchedule, useQuote } from "@/components/quote/QuoteProvider";
import QuoteTitle from "@/components/quote/QuoteTitle";
import QuoteTopBar from "@/components/quote/QuoteTopBar";
import {
  availableTimeCells,
  hasOpenShop,
  validateQuoteAvailability,
} from "@/components/quote/schedule/availability";
import Calendar from "@/components/quote/schedule/Calendar";
import { addDateDays, useToday } from "@/components/quote/schedule/dateKey";
import { preferredSlotsForSchedule } from "@/components/quote/schedule/preferredSlots";
import ScheduleCard from "@/components/quote/schedule/ScheduleCard";
import { useQuoteAvailability } from "@/hooks/useQuoteAvailability";

const MAX_DATES = 3;
const BOOKABLE_DAYS = 14;

/**
 * 4. 날짜 · 시간 선택 (피그마 8286)
 * - 내일 ~ 2주 뒤, 최대 3개 (다시 누르면 해제)
 * - 날짜마다 시간 무관 / 시간 지정(1칸 이상)을 골라야 다음 버튼 활성
 * - TODO: 가능 디자이너(지정 샵만)
 */
export default function QuoteScheduleScreen() {
  const router = useRouter();
  const { draft, update } = useQuote();
  const today = useToday();
  const schedules = draft.schedules ?? [];
  const availability = useQuoteAvailability(draft);
  const shops = availability.shops ?? [];

  const toggleDate = (date: string) => {
    if (schedules.some((s) => s.date === date)) {
      update({ schedules: schedules.filter((s) => s.date !== date) });
    } else if (schedules.length < MAX_DATES && hasOpenShop(date, shops)) {
      update({
        schedules: [...schedules, { date }].sort((a, b) => a.date.localeCompare(b.date)),
      });
    }
  };

  const changeSchedule = (date: string, values: Partial<QuoteSchedule>) =>
    update({ schedules: schedules.map((s) => (s.date === date ? { ...s, ...values } : s)) });

  const scheduleError =
    today && schedules.map((s) => validateQuoteSchedule(s, today)).find(Boolean);
  const error =
    scheduleError ||
    (shops.length && schedules.length
      ? validateQuoteAvailability(schedules.flatMap(preferredSlotsForSchedule), shops)
      : null);
  const ready = !availability.isPending && !availability.isError && !!availability.shops;
  const canNext = !!today && ready && schedules.length > 0 && !error;

  return (
    <main className="bg-gray-0 flex flex-1 flex-col">
      <QuoteTopBar showHome />

      <div className="flex flex-col gap-7">
        <div className="gap-small flex flex-col">
          <QuoteTitle>{"견적 요청 날짜를\n선택해주세요"}</QuoteTitle>
          <p className="px-medium typo-body1-medium text-gray-600">
            날짜는 최대 3개까지 선택가능해요
          </p>
        </div>

        <div className="gap-large flex flex-col">
          <div className="px-medium">
            {availability.isError ? (
              <ContentNotice
                message="샵 영업시간을 불러오지 못했어요."
                error
                onRetry={() => void availability.refetch()}
              />
            ) : availability.isPending || !today ? (
              <div className="h-[320px]" aria-busy="true" />
            ) : !availability.shops ? (
              <ContentNotice message="요청 가능한 샵을 다시 선택해 주세요." />
            ) : (
              <Calendar
                minDate={addDateDays(today, 1)}
                maxDate={addDateDays(today, BOOKABLE_DAYS)}
                selected={schedules.map((s) => s.date)}
                onSelect={toggleDate}
                isDateDisabled={(date) => !hasOpenShop(date, shops)}
              />
            )}
          </div>

          {ready && schedules.length > 0 && (
            <section className="px-medium gap-large flex flex-col">
              <h2 className="typo-body1-semibold text-black">선택 날짜</h2>
              {schedules.map((schedule) => (
                <ScheduleCard
                  key={schedule.date}
                  schedule={schedule}
                  availableHours={availableTimeCells(schedule.date, shops)}
                  available={hasOpenShop(schedule.date, shops)}
                  onChange={(values) => changeSchedule(schedule.date, values)}
                />
              ))}
            </section>
          )}
        </div>
      </div>

      {/* 시간 미선택은 버튼 비활성화로 충분해서 문구 안 띄움 (디자인 QA) */}
      {error && error !== TIME_REQUIRED_MESSAGE && (
        <p role="alert" className="px-medium typo-body2-medium text-[#ed5564]">
          {error}
        </p>
      )}
      <BottomActionBar>
        <Button disabled={!canNext} onClick={() => router.push("/quote/confirm")}>
          다음
        </Button>
      </BottomActionBar>
    </main>
  );
}
