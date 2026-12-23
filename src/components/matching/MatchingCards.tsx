"use client";

import Image, { type StaticImageData } from "next/image";
import { Fragment, useEffect, useState } from "react";

import reservationProgressRing from "@/assets/icons/reservation-progress-ring.svg";
import CalendarIcon from "@/components/icons/CalendarIcon";
import ClockIcon from "@/components/icons/ClockIcon";
import CopyIcon from "@/components/icons/CopyIcon";
import DepositMoneyIcon from "@/components/icons/DepositMoneyIcon";
import LocationIcon from "@/components/icons/LocationIcon";
import { mockDeposit, RESERVATION_STEPS, type ReservationStatus } from "@/mocks/matching";

const wonFormatter = new Intl.NumberFormat("ko-KR");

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
  image: StaticImageData;
  title: string;
  location?: string;
  date?: string;
  time?: string;
  price?: number | string;
  highlight?: boolean;
}) {
  return (
    <>
      <Image
        src={image}
        alt=""
        width={96}
        height={96}
        className="rounded-medium size-24 shrink-0 object-cover"
      />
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
        {price !== undefined && (
          <p className="typo-body2-medium">
            {typeof price === "number" ? formatWon(price) : price}
          </p>
        )}
      </div>
    </>
  );
}

export function ReservationProgress({
  status,
}: {
  status: Exclude<ReservationStatus, "cancelled">;
}) {
  const active = RESERVATION_STEPS.findIndex(({ value }) => status === value);
  return (
    <div className="flex w-full flex-col gap-2">
      <div aria-hidden="true" className="ml-[6.43%] flex h-4 w-[85.53%] items-center gap-1">
        {RESERVATION_STEPS.map(({ value }, index) => (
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
      <ol aria-label="?? ??" className="flex justify-between">
        {RESERVATION_STEPS.map(({ value, label }, index) => (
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

function DepositCountdown() {
  const [seconds, setSeconds] = useState(mockDeposit.countdownSeconds);
  useEffect(() => {
    const end = Date.now() + mockDeposit.countdownSeconds * 1000;
    const timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setSeconds(remaining);
      if (!remaining) window.clearInterval(timer);
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const time = [Math.floor(seconds / 3600), Math.floor((seconds % 3600) / 60), seconds % 60]
    .map((unit) => String(unit).padStart(2, "0"))
    .join(":");
  return (
    <p className="text-primary-500 flex items-center gap-1">
      <ClockIcon size={14} />
      {seconds ? `입금까지 ${time} 남았어요` : "입금 시간이 지났어요"}
    </p>
  );
}

export function DepositCard({ countdown = false }: { countdown?: boolean }) {
  const [copyNotice, setCopyNotice] = useState("");
  async function copyAccount() {
    try {
      await navigator.clipboard.writeText(mockDeposit.account);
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
            {mockDeposit.bank} {mockDeposit.account} {mockDeposit.holder}
          </span>
          <button
            type="button"
            aria-label="예시 계좌번호 복사"
            onClick={copyAccount}
            className="cursor-pointer text-gray-500"
          >
            <CopyIcon size={16} />
          </button>
        </div>
        <div className="typo-caption1-medium leading-4 text-gray-600">
          <p>예약금 {formatWon(mockDeposit.amount)}을 입금해주세요.</p>
          {countdown ? <DepositCountdown /> : <p>입금이 확인되면 최종 확정됩니다.</p>}
          {copyNotice && <p role="status">{copyNotice}</p>}
        </div>
      </div>
    </div>
  );
}
