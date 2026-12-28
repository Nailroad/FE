"use client";

/**
 * 사장님 예약 상세: 승인 대기 / 입금 대기 / 입금 완료 / 예약 확정 / 예약 취소
 * 피그마: 2차_사장님 → 매칭탭 → 예약 승인 대기, 예약 입금 대기, 예약 확정, 예약 취소
 * - 승인 / 예약불가 / 최종 확정 = PATCH /owner/reservations/{id}/approve, reject, confirm
 *   처리 후 상세를 새로 받아서 상태가 바뀜
 */

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import Button from "@/components/common/Button";
import ContentNotice from "@/components/common/ContentNotice";
import ClockIcon from "@/components/icons/ClockIcon";
import { useOwnerReservation, useOwnerReservationAction } from "@/hooks/useOwnerMatching";

import {
  CustomerRequestCard,
  DetailHeader,
  Divider,
  InfoRow,
  InfoSection,
  NoteSection,
  Toast,
} from "./MatchingParts";
import {
  formatDuration,
  formatWon,
  type OwnerReservation,
  type OwnerReservationStatus,
  toReservation,
} from "./ownerMatchingDisplay";

const LIST_HREF = "/owner/matching?tab=reservation";
const TOAST_DURATION_MS = 2000;

const HEADINGS: Record<OwnerReservationStatus, { title: string; description: string }> = {
  approval: { title: "승인 대기", description: "고객의 예약 요청을 확인하고 승인해주세요" },
  deposit: { title: "입금 대기", description: "고객이 입금하고 있습니다. 기다려주세요" },
  paid: { title: "입금 완료", description: "고객이 입금했습니다. 계좌에서 금액을 확인해주세요" },
  confirmed: { title: "예약 확정", description: "확정된 예약이에요" },
  cancelled: { title: "예약 취소", description: "고객이 예약을 취소했어요" },
};

export default function OwnerReservationDetailScreen({ reservationId }: { reservationId: number }) {
  const { session, query } = useOwnerReservation(reservationId);

  const notice = (message: string, onRetry?: () => void, loading = false) => (
    <main className="bg-gray-0 flex min-h-[var(--app-height)] flex-col justify-center">
      <ContentNotice message={message} onRetry={onRetry} error={!!onRetry} loading={loading} />
    </main>
  );

  if (session.isPending) return notice("불러오는 중이에요.", undefined, true);
  if (!session.data) return notice("로그인이 필요해요.");
  if (query.isPending) return notice("불러오는 중이에요.", undefined, true);
  if (!query.data) return notice("예약을 불러오지 못했어요.", () => void query.refetch());

  return <ReservationDetail reservation={toReservation(query.data)} />;
}

function ReservationDetail({ reservation }: { reservation: OwnerReservation }) {
  const router = useRouter();
  const action = useOwnerReservationAction(reservation.id);
  const { status } = reservation;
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
    <main className="bg-gray-0 flex min-h-[var(--app-height)] flex-col gap-6 [&_button:enabled]:cursor-pointer">
      <DetailHeader backHref={LIST_HREF} title={title} description={description}>
        {status === "deposit" && reservation.depositDeadline !== null && (
          <DepositCountdown
            key={reservation.depositDeadline}
            deadline={reservation.depositDeadline}
          />
        )}
      </DetailHeader>

      <div className="px-medium flex flex-col gap-5 pb-6">
        <CustomerRequestCard
          image={reservation.image}
          customer={reservation.customer}
          extension={reservation.extension}
          removal={reservation.removal}
        />
        <div className="flex flex-col gap-3">
          <InfoSection title={confirmed ? "예약 확정 정보" : "예약 요청 정보"}>
            <InfoRow label="예약 날짜">{reservation.date}</InfoRow>
            <InfoRow label="예약 시간">{reservation.time}</InfoRow>
            <InfoRow label="예약 디자이너">{reservation.designer}</InfoRow>
            {/* TODO: 최종 금액은 API에 없어서 숨김 (예상 가격만 옴) */}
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

      {(status === "approval" || status === "paid" || toast || action.error) && (
        <div className="px-medium bg-gray-0 sticky bottom-0 mt-auto flex flex-col gap-3 pt-2 pb-[max(34px,env(safe-area-inset-bottom))]">
          <Toast message={toast} />
          {action.error && (
            <p role="alert" className="typo-caption1-medium text-center text-red-500">
              {action.error.message}
            </p>
          )}
          {status === "approval" && (
            <div className="flex gap-3">
              <button
                type="button"
                disabled={action.isPending || reservation.id < 0}
                // 사유는 선택이라 안 보냄 (사유 입력 화면은 디자인 없음)
                onClick={() =>
                  action.mutate("reject", { onSuccess: () => router.replace(LIST_HREF) })
                }
                className="rounded-medium2 typo-body1-semibold flex h-[52px] flex-1 items-center justify-center border border-gray-300 bg-white text-gray-900"
              >
                예약불가
              </button>
              <Button
                className="w-[212px]! shrink-0"
                disabled={action.isPending || reservation.id < 0}
                onClick={() =>
                  action.mutate("approve", {
                    onSuccess: () => showToast("예약이 승인되었어요. 고객이 입금할거에요."),
                  })
                }
              >
                예약 승인하기
              </Button>
            </div>
          )}
          {status === "paid" && (
            <Button
              disabled={action.isPending || reservation.id < 0}
              onClick={() =>
                action.mutate("confirm", { onSuccess: () => showToast("예약이 확정되었어요.") })
              }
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
function DepositCountdown({ deadline }: { deadline: number }) {
  const [left, setLeft] = useState(() => Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));

  useEffect(() => {
    const update = () => setLeft(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
    const timer = window.setInterval(update, 1000);
    document.addEventListener("visibilitychange", update);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, [deadline]);

  const pad = (value: number) => String(value).padStart(2, "0");
  const time = `${pad(Math.floor(left / 3600))}:${pad(Math.floor((left % 3600) / 60))}:${pad(left % 60)}`;

  return (
    <p className="typo-caption1-medium text-primary-500 flex items-center gap-0.5">
      <ClockIcon size={16} className="shrink-0" />
      입금까지 {time} 남았어요
    </p>
  );
}
