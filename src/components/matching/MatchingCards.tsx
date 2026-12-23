"use client";

import Image, { type StaticImageData } from "next/image";
import { Fragment, useEffect, useState } from "react";

import reservationProgressRing from "@/assets/icons/reservation-progress-ring.svg";
import CalendarIcon from "@/components/icons/CalendarIcon";
import ClockIcon from "@/components/icons/ClockIcon";
import CopyIcon from "@/components/icons/CopyIcon";
import DepositMoneyIcon from "@/components/icons/DepositMoneyIcon";
import LocationIcon from "@/components/icons/LocationIcon";
import type { ReservationDeposit } from "@/types/reservation";

import { displayReservationTime, reservationTimestamp } from "./reservationPresentation";

const wonFormatter = new Intl.NumberFormat("ko-KR");
const steps = [
  { value: "pending", label: "예약 대기" },
  { value: "approved", label: "예약 승인" },
  { value: "confirmed", label: "예약 확정" },
] as const;

export function formatWon(amount: number) {
  return `${wonFormatter.format(amount)}원`;
}

export function MatchingCardContent({
  image,
  title,
  location,
  date,
  time,
  price,
  highlight = false,
}: {
  image?: StaticImageData | string | null;
  title: string;
  location?: string | null;
  date?: string;
  time?: string;
  price?: number | string | null;
  highlight?: boolean;
}) {
  return (
    <>
      {image ? (
        <Image
          src={image}
          alt=""
          width={96}
          height={96}
          unoptimized={typeof image === "string"}
          className="rounded-medium size-24 shrink-0 object-cover"
        />
      ) : (
        <div aria-hidden="true" className="rounded-medium size-24 shrink-0 bg-gray-100" />
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className={`typo-body2-semibold ${highlight ? "text-primary-500" : "text-gray-900"}`}>
          {title}
        </p>
        <div className="typo-caption1-medium flex flex-col gap-1 text-gray-600">
          {location && (
            <p className="flex items-center gap-1">
              <LocationIcon size={14} className="shrink-0" />
              {location}
            </p>
          )}
          {date && (
            <p className="flex items-center gap-1">
              <CalendarIcon size={14} className="shrink-0" />
              {date}
            </p>
          )}
          {time && (
            <p className="flex items-center gap-1">
              <ClockIcon size={14} className="shrink-0" />
              {time}
            </p>
          )}
        </div>
        {price != null && (
          <p className="typo-body2-medium">
            {typeof price === "number" ? formatWon(price) : price}
          </p>
        )}
      </div>
    </>
  );
}

export function ReservationProgress({ status }: { status: (typeof steps)[number]["value"] }) {
  const active = steps.findIndex(({ value }) => status === value);
  return (
    <div className="flex w-full flex-col gap-2">
      <div aria-hidden="true" className="ml-[6.43%] flex h-4 w-[85.53%] items-center gap-1">
        {steps.map(({ value }, index) => (
          <Fragment key={value}>
            {index > 0 && (
              <span
                className={`h-0.5 flex-1 ${index <= Math.max(1, active) ? "bg-[#ED5564]" : "bg-gray-300"}`}
              />
            )}
            {index <= active ? (
              <Image
                src={reservationProgressRing}
                alt=""
                width={16}
                height={16}
                className="shrink-0"
              />
            ) : (
              <span className="size-2.5 shrink-0 rounded-full bg-gray-300" />
            )}
          </Fragment>
        ))}
      </div>
      <ol aria-label="예약 진행" className="flex justify-between">
        {steps.map(({ value, label }, index) => (
          <li
            key={value}
            aria-current={index === active ? "step" : undefined}
            className={`typo-body2-semibold ${index <= active ? "text-[#ED5564]" : "text-gray-400"}`}
          >
            {label}
          </li>
        ))}
      </ol>
    </div>
  );
}

function DepositCountdown({ dueAt }: { dueAt: string }) {
  const deadline = reservationTimestamp(dueAt);
  const [seconds, setSeconds] = useState<number | null>(null);

  useEffect(() => {
    if (!Number.isFinite(deadline)) return;
    const tick = () => setSeconds(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
    tick();
    const timer = window.setInterval(() => {
      tick();
      if (Date.now() >= deadline) window.clearInterval(timer);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [deadline]);

  const { day, time } = displayReservationTime(dueAt);
  if (seconds === null)
    return time ? (
      <p>
        입금 기한 {day} {time}
      </p>
    ) : null;

  const remaining = [Math.floor(seconds / 3600), Math.floor((seconds % 3600) / 60), seconds % 60]
    .map((unit) => String(unit).padStart(2, "0"))
    .join(":");

  return (
    <p className="text-primary-500 flex items-center gap-1">
      <ClockIcon size={14} />
      {seconds > 0 ? `입금까지 ${remaining} 남았어요` : "입금 시간이 지났어요"}
    </p>
  );
}

export function DepositCard({ deposit }: { deposit: ReservationDeposit }) {
  const [copyNotice, setCopyNotice] = useState("");
  async function copyAccount() {
    try {
      await navigator.clipboard.writeText(deposit.accountNumber);
      setCopyNotice("계좌번호를 복사했어요.");
    } catch {
      setCopyNotice("계좌번호를 복사하지 못했어요.");
    }
  }

  return (
    <div className="rounded-medium flex items-center gap-4 bg-gray-100 p-4">
      <DepositMoneyIcon className="shrink-0" />
      <div className="flex min-w-0 flex-col gap-1">
        <div className="typo-body2-medium flex flex-wrap items-center gap-1">
          <span>
            {deposit.bankName} {deposit.accountNumber} {deposit.accountHolder}
          </span>
          <button
            type="button"
            aria-label="계좌번호 복사"
            onClick={copyAccount}
            className="cursor-pointer text-gray-500"
          >
            <CopyIcon size={16} />
          </button>
        </div>
        <div className="typo-caption1-medium leading-4 text-gray-600">
          <p>예약금 {formatWon(deposit.price)}을 입금해주세요.</p>
          <DepositCountdown dueAt={deposit.dueAt} />
          {copyNotice && <p role="status">{copyNotice}</p>}
        </div>
      </div>
    </div>
  );
}
