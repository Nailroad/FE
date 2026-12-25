"use client";

import { type FormEvent, useState } from "react";

import Button from "@/components/common/Button";
import CloseIcon from "@/components/icons/CloseIcon";
import MyDialog from "@/components/my/MyDialog";
import InfoCard from "@/components/quote/confirm/InfoCard";
import { useReservation, useReservationActions } from "@/hooks/useReservations";
import type { RefundAccountRequest, ReservationDetail } from "@/types/reservation";

import { DepositCard } from "./MatchingCards";
import {
  DesignDetails,
  DetailHeading,
  DetailLayout,
  reservationHref,
} from "./MatchingDetailLayout";
import MatchingQueryState from "./MatchingQueryState";
import {
  canCancelReservation,
  displayReservationTime,
  isPastReservation,
  reservationLabels,
  reservationMessages,
} from "./reservationPresentation";

const cancellationMessages: Record<NonNullable<ReservationDetail["cancelledBy"]>, string> = {
  CUSTOMER: "고객이 예약을 취소했어요.",
  OWNER: "샵에서 예약을 취소했어요.",
  ADMIN: "운영팀에서 예약을 취소했어요.",
  SYSTEM: "예약이 자동 취소됐어요.",
};

export default function ReservationDetails({
  reservationId,
  history = false,
  backHref = reservationHref,
}: {
  reservationId: number;
  history?: boolean;
  backHref?: string;
}) {
  const { session, query } = useReservation(reservationId);
  const reservation = session.isSuccess ? query.data : undefined;
  const [cancelOpen, setCancelOpen] = useState(false);
  const [refundAccepted, setRefundAccepted] = useState(false);
  const { cancel } = useReservationActions();
  const past = reservation ? isPastReservation(reservation.status) : history;

  function dismissCancel() {
    if (cancel.isPending) return;
    setCancelOpen(false);
    cancel.reset();
  }

  function submitCancel(refundAccount?: RefundAccountRequest) {
    if (!reservation || cancel.isPending || cancel.isSuccess) return;
    cancel.mutate(
      { reservationId, refundAccount },
      {
        onSuccess: ({ result }) => {
          setRefundAccepted(result.refundable);
          setCancelOpen(false);
          cancel.reset();
        },
      },
    );
  }

  return (
    <DetailLayout title={past ? "시술 내역 상세" : "예약 상세"} back={backHref}>
      <MatchingQueryState session={session} queries={[query]} label="예약 상세" />
      {reservation && (
        <div className="px-medium flex flex-col gap-3 pb-10">
          <div className="mb-3 flex flex-col gap-2">
            <DetailHeading
              title={reservationLabels[reservation.status]}
              description={reservationDescription(reservation)}
            />
            {refundAccepted && (
              <p role="status" className="typo-body2-medium text-primary-500">
                예약금 환불이 접수됐어요.
              </p>
            )}
            {reservation.status === "DEPOSIT_PENDING" && reservation.deposit && (
              <DepositCard deposit={reservation.deposit} />
            )}
          </div>
          <DesignDetails imageUrl={reservation.imageUrl} design={reservation} />
          <ReservationInfo reservation={reservation} />
          {canCancelReservation(reservation.status, reservation.startsAt) && (
            <button
              type="button"
              onClick={() => setCancelOpen(true)}
              className="typo-body1-medium text-primary-500 cursor-pointer py-1"
            >
              예약 취소
            </button>
          )}
        </div>
      )}
      {cancelOpen && reservation && (
        <CancelReservationDialog
          refundable={reservation.refundable}
          onDismiss={dismissCancel}
          onSubmit={submitCancel}
          pending={cancel.isPending}
          error={cancel.error?.message}
        />
      )}
    </DetailLayout>
  );
}

function reservationDescription(reservation: ReservationDetail) {
  const { status, cancelledBy, startsAt } = reservation;
  const { fullDay } = displayReservationTime(startsAt);
  if (status === "COMPLETED" && fullDay) return `${fullDay}에 시술을 받았어요.`;
  if (status === "CANCELLED" && cancelledBy) return cancellationMessages[cancelledBy];
  return reservationMessages[status];
}

function ReservationInfo({ reservation }: { reservation: ReservationDetail }) {
  const { day, time } = displayReservationTime(reservation.startsAt);
  const completed = reservation.status === "COMPLETED";
  const duration =
    reservation.durationMinutes > 0 ? ` (${reservation.durationMinutes}분 예상)` : "";

  return (
    <InfoCard
      title={completed ? "시술 정보" : "예약 정보"}
      rows={[
        { label: completed ? "이용 샵" : "예약 샵", value: reservation.shopName },
        { label: completed ? "시술 날짜" : "예약 날짜", value: day },
        {
          label: completed ? "시술 시간" : "예약 시간",
          value: time ? `${time}${completed ? "" : duration}` : "일정 미정",
        },
        ...(reservation.cancelReason
          ? [{ label: "취소 사유", value: reservation.cancelReason }]
          : []),
      ]}
      compact
    />
  );
}

function CancelReservationDialog({
  refundable,
  onDismiss,
  onSubmit,
  pending,
  error,
}: {
  refundable: boolean;
  onDismiss: () => void;
  onSubmit: (refundAccount?: RefundAccountRequest) => void;
  pending: boolean;
  error?: string;
}) {
  const [bankName, setBankName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [accountHolder, setAccountHolder] = useState("");
  const accountComplete = Boolean(bankName.trim() && accountNumber && accountHolder.trim());

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || (refundable && !accountComplete)) return;
    onSubmit(
      refundable
        ? { bankName: bankName.trim(), accountNumber, accountHolder: accountHolder.trim() }
        : undefined,
    );
  }

  const fieldClass = "rounded-medium typo-body2-medium h-11 w-full border border-gray-300 px-3";
  return (
    <MyDialog label="예약 취소 확인" onDismiss={onDismiss}>
      <form className="relative flex flex-col gap-4 p-5 pt-10" onSubmit={submit}>
        <button
          type="button"
          aria-label="닫기"
          onClick={onDismiss}
          disabled={pending}
          className="absolute top-3 right-4 cursor-pointer text-gray-600 disabled:cursor-wait"
        >
          <CloseIcon size={20} />
        </button>
        <h3 className="typo-heading2-semibold text-center">예약을 취소하시겠어요?</h3>
        {refundable && (
          <fieldset disabled={pending} className="flex flex-col gap-2">
            <legend className="typo-body2-medium mb-2">
              예약금을 돌려받을 계좌를 입력해 주세요.
            </legend>
            <input
              aria-label="은행명"
              placeholder="은행명"
              className={fieldClass}
              value={bankName}
              onChange={(event) => setBankName(event.target.value)}
            />
            <input
              aria-label="계좌번호"
              inputMode="numeric"
              placeholder="계좌번호 (숫자만 입력)"
              className={fieldClass}
              value={accountNumber}
              onChange={(event) => setAccountNumber(event.target.value.replace(/\D/g, ""))}
            />
            <input
              aria-label="예금주"
              placeholder="예금주"
              maxLength={30}
              className={fieldClass}
              value={accountHolder}
              onChange={(event) => setAccountHolder(event.target.value)}
            />
          </fieldset>
        )}
        {error && (
          <p role="alert" className="typo-body2-medium text-red-500">
            {error}
          </p>
        )}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onDismiss}
            disabled={pending}
            className="rounded-medium typo-body1-medium h-[46px] flex-1 cursor-pointer border border-gray-300 disabled:cursor-wait"
          >
            아니요
          </button>
          <Button
            type="submit"
            loading={pending}
            disabled={refundable && !accountComplete}
            className="h-[46px] w-auto flex-1 cursor-pointer"
          >
            예약 취소
          </Button>
        </div>
      </form>
    </MyDialog>
  );
}
