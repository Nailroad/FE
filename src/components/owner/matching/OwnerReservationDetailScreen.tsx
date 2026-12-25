"use client";

/**
 * 사장님 예약 상세: 승인 대기 / 입금 대기 / 입금 완료 / 예약 확정 / 예약 취소
 * 피그마: 2차_사장님 → 매칭탭 → 예약 승인 대기, 예약 입금 대기, 예약 확정, 예약 취소
 * TODO: 예약 승인 / 거절 / 최종 확정 API 연결 (PATCH /owner/reservations/{id}/approve, reject, confirm)
 */

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import Button from "@/components/common/Button";
import ClockIcon from "@/components/icons/ClockIcon";
import {
  formatDuration,
  formatWon,
  type OwnerReservation,
  type OwnerReservationStatus,
} from "@/mocks/owner/matching";

import {
  CustomerRequestCard,
  DetailHeader,
  Divider,
  InfoRow,
  InfoSection,
  NoteSection,
  Toast,
} from "./MatchingParts";

const LIST_HREF = "/owner/matching?tab=reservation";
const TOAST_DURATION_MS = 2000;

const HEADINGS: Record<OwnerReservationStatus, { title: string; description: string }> = {
  approval: { title: "승인 대기", description: "고객의 예약 요청을 확인하고 승인해주세요" },
  deposit: { title: "입금 대기", description: "고객이 입금하고 있습니다. 기다려주세요" },
  paid: { title: "입금 완료", description: "고객이 입금했습니다. 계좌에서 금액을 확인해주세요" },
  confirmed: { title: "예약 확정", description: "확정된 예약이에요" },
  cancelled: { title: "예약 취소", description: "고객이 예약을 취소했어요" },
};

export default function OwnerReservationDetailScreen({
  reservation,
}: {
  reservation: OwnerReservation;
}) {
  const router = useRouter();
  const [status, setStatus] = useState(reservation.status);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  const { title, description } = HEADINGS[status];
  const confirmed = status === "confirmed";

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  function showToast(message: string) {
    window.clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = window.setTimeout(() => setToast(null), TOAST_DURATION_MS);
  }

  return (
    <main className="bg-gray-0 flex min-h-dvh flex-col gap-6 pt-[env(safe-area-inset-top)] [&_button:enabled]:cursor-pointer">
      <DetailHeader backHref={LIST_HREF} title={title} description={description}>
        {status === "deposit" && reservation.depositSecondsLeft !== undefined && (
          <DepositCountdown seconds={reservation.depositSecondsLeft} />
        )}
      </DetailHeader>

      <div className="px-medium flex flex-col gap-5 pb-6">
        <CustomerRequestCard
          image={reservation.image}
          customer={reservation.maskedCustomer}
          extension={reservation.extension}
          removal={reservation.removal}
        />
        <div className="flex flex-col gap-3">
          <InfoSection title={confirmed ? "예약 확정 정보" : "예약 요청 정보"}>
            <InfoRow label="예약 날짜">{reservation.date}</InfoRow>
            <InfoRow label="예약 시간">{reservation.time}</InfoRow>
            <InfoRow label="예약 디자이너">{reservation.designer}</InfoRow>
            {confirmed && <InfoRow label="최종 금액">{formatWon(reservation.finalPrice)}</InfoRow>}
          </InfoSection>
          <Divider />
          <InfoSection title="견적 정보">
            <InfoRow label="예상 가격">{formatWon(reservation.price)}</InfoRow>
            <InfoRow label="예상 소요 시간">{formatDuration(reservation.duration)}</InfoRow>
          </InfoSection>
          <Divider />
          <NoteSection note={reservation.note} />
        </div>
      </div>

      {(status === "approval" || status === "paid" || toast) && (
        <div className="px-medium bg-gray-0 sticky bottom-0 mt-auto flex flex-col gap-3 pt-2 pb-[max(34px,env(safe-area-inset-bottom))]">
          <Toast message={toast} />
          {status === "approval" && (
            <div className="flex gap-3">
              <button
                type="button"
                // TODO: 예약 거절 API 연결 (사유 입력 화면은 디자인 확인 필요)
                onClick={() => router.replace(LIST_HREF)}
                className="rounded-medium2 typo-body1-semibold flex h-[52px] flex-1 items-center justify-center border border-gray-300 bg-white text-gray-900"
              >
                예약불가
              </button>
              <Button
                className="w-[212px]! shrink-0"
                onClick={() => {
                  setStatus("deposit");
                  showToast("예약이 승인되었어요. 고객이 입금할거에요.");
                }}
              >
                예약 승인하기
              </Button>
            </div>
          )}
          {status === "paid" && (
            <Button
              onClick={() => {
                setStatus("confirmed");
                showToast("예약이 확정되었어요.");
              }}
            >
              예약 확정하기
            </Button>
          )}
        </div>
      )}
    </main>
  );
}

/** 입금 마감까지 남은 시간 (1초마다 줄어듦) */
function DepositCountdown({ seconds }: { seconds: number }) {
  const [left, setLeft] = useState(seconds);

  useEffect(() => {
    const timer = window.setInterval(() => setLeft((prev) => Math.max(0, prev - 1)), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const pad = (value: number) => String(value).padStart(2, "0");
  const time = `${pad(Math.floor(left / 3600))}:${pad(Math.floor((left % 3600) / 60))}:${pad(left % 60)}`;

  return (
    <p className="typo-caption1-medium text-primary-500 flex items-center gap-0.5">
      <ClockIcon size={16} className="shrink-0" />
      입금까지 {time} 남았어요
    </p>
  );
}
