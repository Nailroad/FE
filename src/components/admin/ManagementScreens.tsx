"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import {
  adminEstimate,
  adminEstimates,
  adminReservation,
  adminReservations,
  cancelAdminReservation,
} from "@/apis/admin";
import {
  AdminBadge,
  AdminConfirm,
  AdminHeader,
  AdminRows,
  AdminTabs,
  formatWon,
} from "@/components/admin/AdminControls";
import Button from "@/components/common/Button";
import ContentNotice from "@/components/common/ContentNotice";
import {
  displayDay,
  displayReservationTime,
  reservationTimestamp,
} from "@/components/matching/reservationPresentation";
import { useAdminAction, useAdminPages, useAdminQuery } from "@/hooks/useAdminQueries";
import type { AdminEstimateItem, AdminPage, AdminReservationItem } from "@/types/adminApi";
import type { AdminEstimateStatus, AdminReservationStatus } from "@/types/adminManagement";

const ESTIMATE_FILTERS = [
  { value: "REQUESTED", label: "견적 요청" },
  { value: "ARRIVED", label: "견적 도착" },
  { value: "RESERVED", label: "매칭 완료" },
  { value: "ENDED", label: "만료/거절" },
] as const;
const RESERVATION_FILTERS = [
  { value: "REQUESTED", label: "승인 대기" },
  { value: "WAITING", label: "확정 대기" },
  { value: "CONFIRMED", label: "예약 확정" },
  { value: "ENDED", label: "예약 종료" },
] as const;
type EstimateFilter = (typeof ESTIMATE_FILTERS)[number]["value"];
type ReservationFilter = (typeof RESERVATION_FILTERS)[number]["value"];
const estimateLabel: Record<AdminEstimateStatus, string> = {
  REQUESTED: "견적 요청",
  ARRIVED: "견적 도착",
  RESERVED: "매칭 완료",
  DECLINED: "거절",
  EXPIRED: "만료",
};
const reservationLabel: Record<AdminReservationStatus, string> = {
  REQUESTED: "승인 대기",
  DEPOSIT_PENDING: "입금 대기",
  DEPOSIT_CONFIRMED: "확정 대기",
  CONFIRMED: "예약 확정",
  REJECTED: "예약 거절",
  CHANGE_REQUESTED: "변경 요청",
  CHANGED: "예약 변경",
  CANCELLED: "예약 취소",
  CANCELLED_UNPAID: "미입금 취소",
  COMPLETED: "예약 종료",
};
const displayId = (id: number) => String(Math.abs(id)).padStart(6, "0");
const dateDisplay = (date: string) => {
  const time = reservationTimestamp(date);
  return Number.isFinite(time)
    ? new Intl.DateTimeFormat("sv-SE", {
        timeZone: "Asia/Seoul",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      })
        .format(time)
        .replaceAll("-", ".")
    : "—";
};
const timeDisplay = (date: string) => dateDisplay(date) + " " + displayReservationTime(date).time;

function StatusPills<T extends string>({
  filters,
  value,
  onChange,
}: {
  filters: readonly { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="grid h-[42px] grid-cols-4 rounded-full border border-gray-300 p-1">
      {filters.map((item) => (
        <button
          type="button"
          key={item.value}
          aria-pressed={value === item.value}
          onClick={() => onChange(item.value)}
          className={
            "typo-body2-medium cursor-pointer rounded-full " +
            (value === item.value ? "bg-gray-900 text-white" : "text-gray-600")
          }
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

const DETAIL_LINK =
  "typo-body2-semibold rounded-medium2 flex h-[46px] items-center justify-center border border-gray-300";

export function ManagementScreen() {
  const router = useRouter();
  const params = useSearchParams();
  const tab = params.get("kind") === "reservation" ? "reservation" : "estimate";
  const [estimateFilter, setEstimateFilter] = useState<EstimateFilter>("REQUESTED");
  const [reservationFilter, setReservationFilter] = useState<ReservationFilter>("REQUESTED");
  const estimatesQuery = useAdminPages<AdminEstimateItem, AdminPage<AdminEstimateItem>>(
    ["estimates", estimateFilter],
    (token, cursor) =>
      adminEstimates(token, estimateFilter === "ENDED" ? "CLOSED" : estimateFilter, cursor),
    tab === "estimate",
  );
  const reservationsQuery = useAdminPages<AdminReservationItem, AdminPage<AdminReservationItem>>(
    ["reservations", reservationFilter],
    (token, cursor) =>
      adminReservations(
        token,
        reservationFilter === "WAITING"
          ? "CONFIRM_PENDING"
          : reservationFilter === "ENDED"
            ? "CLOSED"
            : reservationFilter,
        cursor,
      ),
    tab === "reservation",
  );
  const shownEstimates = (estimatesQuery.data?.pages.flatMap((page) => page.items) ?? []).filter(
    (item) => !estimatesQuery.isError || item.estimateId > 0,
  );
  const shownReservations = (
    reservationsQuery.data?.pages.flatMap((page) => page.items) ?? []
  ).filter((item) => !reservationsQuery.isError || item.reservationId > 0);
  const query = tab === "estimate" ? estimatesQuery : reservationsQuery;
  return (
    <main>
      <AdminHeader title="관리" />
      <AdminTabs
        items={[
          { value: "estimate", label: "견적 내역" },
          { value: "reservation", label: "예약 내역" },
        ]}
        value={tab}
        onChange={(value) => router.replace("/admin/manage?kind=" + value)}
      />
      <section className="px-medium flex flex-col gap-3 pt-4">
        {tab === "estimate" ? (
          <>
            <StatusPills
              filters={ESTIMATE_FILTERS}
              value={estimateFilter}
              onChange={setEstimateFilter}
            />
            {shownEstimates.map((item) => (
              <article
                key={item.estimateId}
                className="rounded-medium2 p-medium flex flex-col gap-3 border border-gray-200"
              >
                <div className="flex justify-between">
                  <h2 className="typo-body1-semibold">{item.customerName}</h2>
                  <AdminBadge label={estimateLabel[item.status]} />
                </div>
                <p className="typo-body2-medium text-gray-600">
                  견적 ID {displayId(item.estimateId)} {item.estimateId < 0 && "(예시)"}
                </p>
                <AdminRows
                  rows={[
                    ["요청일", dateDisplay(item.createdAt)],
                    ["응답 현황", item.answeredShopCount + "/" + item.requestedShopCount + "개 샵"],
                  ]}
                />
                <Link className={DETAIL_LINK} href={"/admin/manage/estimates/" + item.estimateId}>
                  상세보기
                </Link>
              </article>
            ))}
            {estimatesQuery.isSuccess && !shownEstimates.length && (
              <ContentNotice message="견적 내역이 없어요." />
            )}
          </>
        ) : (
          <>
            <StatusPills
              filters={RESERVATION_FILTERS}
              value={reservationFilter}
              onChange={setReservationFilter}
            />
            {shownReservations.map((item) => (
              <article
                key={item.reservationId}
                className="rounded-medium2 p-medium flex flex-col gap-3 border border-gray-200"
              >
                <div className="flex justify-between">
                  <h2 className="typo-body1-semibold">{item.customerName}</h2>
                  <AdminBadge
                    label={reservationLabel[item.status]}
                    tone={
                      reservationFilter === "CONFIRMED"
                        ? "green"
                        : reservationFilter === "ENDED"
                          ? "gray"
                          : "yellow"
                    }
                  />
                </div>
                <p className="typo-body2-medium text-gray-600">
                  {displayId(item.reservationId)} {item.reservationId < 0 && "(예시)"}
                </p>
                <AdminRows
                  rows={[
                    ["예약샵", item.shopName],
                    ["시술 일시", timeDisplay(item.startsAt)],
                    ["견적 금액", formatWon(item.price)],
                  ]}
                />
                <Link
                  className={DETAIL_LINK}
                  href={"/admin/manage/reservations/" + item.reservationId}
                >
                  상세보기
                </Link>
              </article>
            ))}
            {reservationsQuery.isSuccess && !shownReservations.length && (
              <ContentNotice message="예약 내역이 없어요." />
            )}
          </>
        )}
        {query.isPending && <ContentNotice loading message="불러오는 중이에요." />}
        {query.isError && (
          <ContentNotice error message={query.error.message} onRetry={() => void query.refetch()} />
        )}
        {query.hasNextPage && (
          <Button loading={query.isFetchingNextPage} onClick={() => void query.fetchNextPage()}>
            더보기
          </Button>
        )}
      </section>
    </main>
  );
}

export function EstimateDetailScreen() {
  const { id } = useParams<{ id: string }>();
  const query = useAdminQuery(["estimate", Number(id)], (token) =>
    adminEstimate(token, Number(id)),
  );
  const estimate = query.data;
  const labels = {
    ANSWERED: "응답 완료",
    PENDING: "응답 대기",
    DECLINED: "시술 불가",
    EXPIRED: "만료",
  };
  return (
    <main>
      <AdminHeader back="/admin/manage?kind=estimate" />
      {query.isPending ? (
        <ContentNotice loading message="불러오는 중이에요." />
      ) : query.isError ? (
        <ContentNotice error message={query.error.message} onRetry={() => void query.refetch()} />
      ) : !estimate ? (
        <ContentNotice error message="견적 내역을 찾을 수 없어요." />
      ) : (
        <section className="px-medium flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h1 className="typo-heading1-semibold">{displayId(estimate.estimateId)}</h1>
            <AdminBadge label={estimateLabel[estimate.status]} />
          </div>
          <article className="rounded-medium p-medium flex items-center gap-4 border border-gray-300">
            <span className="rounded-medium relative size-24 shrink-0 overflow-hidden bg-gray-100">
              <Image
                src={estimate.imageUrl}
                alt="요청 디자인"
                fill
                sizes="96px"
                className="object-cover"
                unoptimized
              />
            </span>
            <dl className="typo-body2-medium grid min-w-0 grid-cols-[52px_minmax(0,1fr)] gap-2">
              <dt className="text-gray-600">고객명</dt>
              <dd>{estimate.customerName}</dd>
              <dt className="text-gray-600">요청일</dt>
              <dd>{dateDisplay(estimate.createdAt)}</dd>
              <dt className="text-gray-600">희망 지역</dt>
              <dd>{estimate.region}</dd>
              <dt className="text-gray-600">연장</dt>
              <dd>
                {estimate.extensionRequired ? (estimate.extensionCount ?? "—") + "개" : "없음"}
              </dd>
              <dt className="text-gray-600">제거</dt>
              <dd>
                {estimate.removalType === "NONE"
                  ? "없음"
                  : (estimate.removalType === "SAME_SALON" ? "자샵" : "타샵") +
                    " " +
                    estimate.removalItems
                      .map((item) => (item === "GEL" ? "젤" : "연장"))
                      .join(", ")}
              </dd>
            </dl>
          </article>
          <div className="flex items-center justify-between">
            <h2 className="typo-body1-semibold">샵별 견적 요청 현황</h2>
            <p className="typo-body2-medium text-gray-600">총 {estimate.shops.length}개 샵</p>
          </div>
          <div className="flex flex-col gap-2">
            {estimate.shops.map((shop, index) => (
              <article key={index} className="rounded-medium2 p-medium border border-gray-300">
                <div className="flex items-center justify-between">
                  <h3 className="typo-body2-semibold">{shop.shopName}</h3>
                  <AdminBadge
                    label={labels[shop.status]}
                    tone={
                      shop.status === "ANSWERED"
                        ? "green"
                        : shop.status === "DECLINED"
                          ? "red"
                          : "gray"
                    }
                  />
                </div>
                <div className="typo-body2-medium mt-2 flex flex-wrap gap-2">
                  <span className="text-gray-600">제안금액</span>
                  <span>{shop.price === null ? "–" : formatWon(shop.price)}</span>
                  <span className="text-gray-600">소요시간</span>
                  <span>{shop.durationTimes === null ? "–" : shop.durationTimes + "분"}</span>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

export function ReservationDetailScreen() {
  const { id } = useParams<{ id: string }>();
  const query = useAdminQuery(["reservation", Number(id)], (token) =>
    adminReservation(token, Number(id)),
  );
  const reservation = query.data;
  const estimateQuery = useAdminQuery(
    ["estimate", reservation?.estimateId],
    (token) => adminEstimate(token, reservation!.estimateId),
    reservation?.status === "REQUESTED" && Boolean(reservation.estimateId),
  );
  const [cancelOpen, setCancelOpen] = useState(false);
  const [reason, setReason] = useState("");
  const mutation = useAdminAction((token, reason: string) =>
    cancelAdminReservation(token, Number(id), reason),
  );
  const [now] = useState(() => Date.now());
  const canCancel =
    reservation &&
    reservation.reservationId > 0 &&
    ["REQUESTED", "DEPOSIT_PENDING", "DEPOSIT_CONFIRMED", "CONFIRMED"].includes(
      reservation.status,
    ) &&
    reservationTimestamp(reservation.startsAt) > now;
  const removal = { NONE: "제거 없음", SAME_SALON: "자샵 제거", DIFFERENT_SALON: "타샵 제거" };
  return (
    <main>
      <AdminHeader back="/admin/manage?kind=reservation" />
      {query.isPending ? (
        <ContentNotice loading message="불러오는 중이에요." />
      ) : query.isError ? (
        <ContentNotice error message={query.error.message} onRetry={() => void query.refetch()} />
      ) : !reservation ? (
        <ContentNotice error message="예약 내역을 찾을 수 없어요." />
      ) : (
        <section className="px-medium flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h1 className="typo-heading1-semibold">{displayId(reservation.reservationId)}</h1>
            <AdminBadge label={reservationLabel[reservation.status]} tone="yellow" />
          </div>
          <article className="rounded-medium p-medium flex items-center gap-4 border border-gray-300">
            <span className="rounded-medium relative size-24 shrink-0 overflow-hidden bg-gray-100">
              {reservation.imageUrl && (
                <Image
                  src={reservation.imageUrl}
                  alt="예약 디자인"
                  fill
                  sizes="96px"
                  className="object-cover"
                  unoptimized
                />
              )}
            </span>
            <dl className="typo-body2-medium grid min-w-0 grid-cols-[52px_minmax(0,1fr)] gap-2">
              <dt className="text-gray-600">고객명</dt>
              <dd>{reservation.customerName}</dd>
              <dt className="text-gray-600">연장 여부</dt>
              <dd>
                {reservation.extensionRequired
                  ? (reservation.extensionCount ?? "—") + "개"
                  : "없음"}
              </dd>
              <dt className="text-gray-600">제거 여부</dt>
              <dd>
                {removal[reservation.removalType]}{" "}
                {reservation.removalItems
                  .map((item) => (item === "GEL" ? "젤" : "연장"))
                  .join(", ")}
              </dd>
            </dl>
          </article>
          {reservation.status === "REQUESTED" && (
            <AdminRows
              rows={[
                [
                  "희망 날짜",
                  estimateQuery.isPending ? (
                    "불러오는 중이에요."
                  ) : estimateQuery.isError ? (
                    <button
                      type="button"
                      className="cursor-pointer underline"
                      onClick={() => void estimateQuery.refetch()}
                    >
                      다시 시도
                    </button>
                  ) : (
                    estimateQuery.data?.preferredDates.map(displayDay).join(", ") || "—"
                  ),
                ],
              ]}
            />
          )}
          <h2 className="typo-body1-semibold">예약 정보</h2>
          <dl className="typo-body2-medium grid grid-cols-[84px_minmax(0,1fr)] gap-3">
            {(
              [
                ["예약 번호", displayId(reservation.reservationId)],
                ["예약 날짜", dateDisplay(reservation.startsAt)],
                ["예약 시간", displayReservationTime(reservation.startsAt).time],
                ["예약 디자이너", reservation.designerName],
                ["견적 금액", formatWon(reservation.price)],
              ] as const
            ).map(([label, value]) => (
              <div key={label} className="contents">
                <dt className="text-gray-600">{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <hr className="border-gray-200" />
          <h2 className="typo-body1-semibold">시술 참고사항</h2>
          <div className="rounded-medium typo-body2-medium bg-gray-50 p-4 text-gray-600">
            {reservation.customerRequest ?? "없음"}
          </div>
          {reservation.cancelReason && (
            <AdminRows rows={[["취소 사유", reservation.cancelReason]]} />
          )}
          {reservation.rejectReason && (
            <AdminRows rows={[["거절 사유", reservation.rejectReason]]} />
          )}
          {canCancel && (
            <Button
              onClick={() => {
                mutation.reset();
                setCancelOpen(true);
              }}
            >
              예약 취소
            </Button>
          )}
          {cancelOpen && (
            <AdminConfirm
              title="예약 취소"
              label="예약 취소"
              onClose={() => setCancelOpen(false)}
              loading={mutation.isPending}
              notice={mutation.error?.message}
              onConfirm={() =>
                mutation.mutate(reason.trim(), { onSuccess: () => setCancelOpen(false) })
              }
            >
              <textarea
                aria-label="취소 사유"
                maxLength={100}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder="취소 사유 (선택)"
                className="rounded-medium border border-gray-300 p-3"
              />
              <p className="typo-body2-medium text-gray-600">
                고객과 사장님에게 예약 취소 알림이 전송됩니다.
              </p>
            </AdminConfirm>
          )}
        </section>
      )}
    </main>
  );
}
