"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import {
  AdminBadge,
  AdminConfirm,
  AdminFilter,
  AdminHeader,
  AdminRows,
  AdminTabs,
  formatWon,
} from "@/components/admin/AdminControls";
import Button from "@/components/common/Button";
import ContentNotice from "@/components/common/ContentNotice";
import CopyIcon from "@/components/icons/CopyIcon";
import DepositMoneyIcon from "@/components/icons/DepositMoneyIcon";
import SearchField from "@/components/quote/SearchField";
import { deposits, refunds } from "@/mocks/admin/management";

const PAYMENT_FILTERS = [
  { value: "ALL", label: "입금 상태 전체" },
  { value: "WAITING", label: "입금 대기" },
  { value: "CHECK", label: "확인 대기" },
  { value: "CONFIRMED", label: "확인 완료" },
] as const;
const SETTLEMENT_FILTERS = [
  { value: "ALL", label: "정산 상태 전체" },
  { value: "WAITING", label: "정산 대기" },
  { value: "CONFIRMED", label: "정산 완료" },
] as const;
const REFUND_FILTERS = [
  { value: "ALL", label: "환불 상태 전체" },
  { value: "WAITING", label: "환불 대기" },
  { value: "CONFIRMED", label: "환불 완료" },
] as const;
const STATUS = { WAITING: "입금 대기", CHECK: "확인 대기", CONFIRMED: "확인 완료" } as const;
const formatDate = (date: string) =>
  new Intl.DateTimeFormat("ko-KR", {
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
    timeZone: "Asia/Seoul",
  })
    .format(new Date(date + "+09:00"))
    .replaceAll(". ", ".")
    .replace(/\.\(/, " (");
const formatDateTime = (date: string) => formatDate(date) + " " + date.slice(11, 16);

export function PaymentsScreen() {
  const router = useRouter();
  const params = useSearchParams();
  const tab = params.get("tab") === "refund" ? "refund" : "deposit";
  const [kind, setKind] = useState<"deposit" | "settlement">("deposit");
  const [filter, setFilter] = useState<"ALL" | "WAITING" | "CHECK" | "CONFIRMED">("ALL");
  const [keyword, setKeyword] = useState("");
  const [action, setAction] = useState<{ label: string; id: number } | null>(null);
  const [notice, setNotice] = useState(false);
  const isSettlement = tab === "deposit" && kind === "settlement";
  const matches = (item: { shopName: string; customerName: string; reservationId: number }) =>
    (item.shopName + " " + item.customerName + " " + item.reservationId).includes(keyword.trim());
  const shownDeposits = deposits.filter(
    (item) =>
      matches(item) &&
      (!isSettlement || item.status === "CONFIRMED") &&
      (filter === "ALL" ||
        (isSettlement
          ? (item.settled ? "CONFIRMED" : "WAITING") === filter
          : item.status === filter)),
  );
  const shownRefunds = refunds.filter(
    (item) =>
      matches(item) && (filter === "ALL" || (item.refundedAt ? "CONFIRMED" : "WAITING") === filter),
  );
  function open(label: string, id: number) {
    setAction({ label, id });
    setNotice(false);
  }
  return (
    <main>
      <AdminHeader title="예약금" />
      <AdminTabs
        items={[
          { value: "deposit", label: "예약금" },
          { value: "refund", label: "환불" },
        ]}
        value={tab}
        onChange={(value) => {
          router.replace("/admin/payments?tab=" + value);
          setFilter("ALL");
        }}
      />
      <section className="px-medium flex flex-col gap-4 pt-4">
        {tab === "deposit" && (
          <AdminTabs
            pills
            items={[
              { value: "deposit", label: "입금 관리" },
              { value: "settlement", label: "정산 관리" },
            ]}
            value={kind}
            onChange={(value) => {
              setKind(value);
              setFilter("ALL");
            }}
          />
        )}
        <SearchField
          value={keyword}
          onChange={setKeyword}
          placeholder="내용을 입력해주세요."
          variant="plain"
        />
        <div className="flex items-center justify-between">
          <p className="typo-body2-medium text-gray-600">
            총 {tab === "refund" ? shownRefunds.length : shownDeposits.length}건
          </p>
          <AdminFilter
            items={
              tab === "refund"
                ? REFUND_FILTERS
                : isSettlement
                  ? SETTLEMENT_FILTERS
                  : PAYMENT_FILTERS
            }
            value={filter}
            onChange={setFilter}
          />
        </div>
        {tab === "refund" ? (
          <>
            {shownRefunds.map((item) => (
              <article
                key={item.reservationId}
                className="rounded-medium2 p-medium flex flex-col gap-3 border border-gray-200"
              >
                <div className="flex justify-between">
                  <h2 className="typo-body1-semibold">{item.shopName}</h2>
                  <AdminBadge
                    label={item.refundedAt ? "환불 완료" : "환불 대기"}
                    tone={item.refundedAt ? "green" : "yellow"}
                  />
                </div>
                <p className="typo-body2-medium">
                  {item.customerName} ·{" "}
                  <span className="text-gray-600">
                    {Math.abs(item.reservationId).toString().padStart(6, "0")}
                  </span>
                </p>
                <AdminRows
                  rows={[
                    ["시술일", formatDate(item.startsAt)],
                    ["취소일", formatDate(item.cancelledAt)],
                  ]}
                />
                <div className="typo-body1-semibold flex justify-between border-t border-gray-200 pt-2">
                  <span>환불액</span>
                  <span>{formatWon(item.refundPrice)}</span>
                </div>
                <Link
                  href={"/admin/payments/refunds/" + item.reservationId}
                  className="typo-body2-semibold rounded-medium2 flex h-[46px] items-center justify-center border border-gray-300"
                >
                  {item.refundedAt ? "환불 내역" : "환불 상세"}
                </Link>
              </article>
            ))}
            {!shownRefunds.length && <ContentNotice message="환불 내역이 없어요." />}
          </>
        ) : (
          <>
            {shownDeposits.map((item) => (
              <article
                key={item.reservationId}
                className="rounded-medium2 p-medium flex flex-col gap-3 border border-gray-200"
              >
                <div className="flex justify-between">
                  <h2 className="typo-body1-semibold">{item.shopName}</h2>
                  <AdminBadge
                    label={
                      isSettlement
                        ? item.settled
                          ? "정산 완료"
                          : "정산 대기"
                        : STATUS[item.status]
                    }
                    tone={
                      isSettlement
                        ? item.settled
                          ? "green"
                          : "yellow"
                        : item.status === "CONFIRMED"
                          ? "green"
                          : item.status === "CHECK"
                            ? "yellow"
                            : "gray"
                    }
                  />
                </div>
                <p className="typo-body2-medium">
                  {item.customerName} ·{" "}
                  <span className="text-gray-600">
                    {Math.abs(item.reservationId).toString().padStart(6, "0")}
                  </span>
                </p>
                <AdminRows
                  rows={
                    isSettlement
                      ? [
                          ["예약금", formatWon(item.depositPrice)],
                          ["수수료", formatWon(item.feePrice)],
                        ]
                      : [
                          ["시술일", formatDate(item.startsAt)],
                          ["예약금", formatWon(item.depositPrice)],
                        ]
                  }
                />
                {isSettlement && (
                  <div className="typo-body1-semibold flex justify-between border-t border-gray-200 pt-2">
                    <span>정산액</span>
                    <span>{formatWon(item.paymentPrice)}</span>
                  </div>
                )}
                {isSettlement
                  ? !item.settled && (
                      <Button
                        className="h-[46px]! cursor-pointer"
                        onClick={() => open("정산 완료 처리", item.reservationId)}
                      >
                        정산 완료 처리
                      </Button>
                    )
                  : item.status === "CHECK" && (
                      <Button
                        className="h-[46px]! cursor-pointer"
                        onClick={() => open("입금 확인", item.reservationId)}
                      >
                        입금 확인
                      </Button>
                    )}
              </article>
            ))}
            {!shownDeposits.length && <ContentNotice message="조회된 내역이 없어요." />}
          </>
        )}
      </section>
      {action && (
        <AdminConfirm
          title={action.label}
          label="확인"
          onClose={() => setAction(null)}
          onConfirm={() => setNotice(true)}
          notice={notice ? "API 연동 준비 중이에요." : undefined}
        >
          <p className="typo-body2-medium text-center text-gray-600">
            예약 번호 {Math.abs(action.id).toString().padStart(6, "0")}
          </p>
        </AdminConfirm>
      )}
    </main>
  );
}

export function RefundDetailScreen() {
  const { id } = useParams<{ id: string }>();
  const item = refunds.find((entry) => entry.reservationId === Number(id));
  const [confirm, setConfirm] = useState(false);
  const [notice, setNotice] = useState(false);
  const [copied, setCopied] = useState(false);
  if (!item)
    return (
      <main>
        <AdminHeader back="/admin/payments?tab=refund" title="환불 상세" />
        <ContentNotice error message="환불 내역을 찾을 수 없어요." />
      </main>
    );
  const groups: { title: string; rows: [string, string][] }[] = [
    {
      title: "예약 정보",
      rows: [
        ["예약 번호", Math.abs(item.reservationId).toString().padStart(6, "0")],
        ["고객명", item.customerName],
        ["확정 여부", item.confirmed ? "확정 완료" : "확정 전"],
        ["시술 일시", formatDateTime(item.startsAt)],
      ],
    },
    {
      title: "취소 정보",
      rows: [
        ["취소 일시", formatDateTime(item.cancelledAt)],
        ["취소 사유", item.cancelReason],
      ],
    },
    {
      title: "환불 정보",
      rows: [
        ["예약금", "—"],
        ["환불 기준", item.refundBasis],
        ["환불 금액", formatWon(item.refundPrice)],
      ],
    },
  ];
  return (
    <main className="flex flex-1 flex-col">
      <AdminHeader
        back="/admin/payments?tab=refund"
        title={item.refundedAt ? "환불 내역" : "환불 상세"}
      />
      <section className="px-medium flex flex-1 flex-col gap-4">
        <div className="flex items-center justify-between">
          <h1 className="typo-heading1-semibold">{item.shopName}</h1>
          <AdminBadge
            tone={item.refundedAt ? "green" : "yellow"}
            label={item.refundedAt ? "환불 완료" : "환불 대기"}
          />
        </div>
        {groups.map(({ title, rows }) => (
          <article
            key={title}
            className="rounded-medium2 p-medium flex flex-col gap-3 border border-gray-300"
          >
            <h2 className="typo-body1-semibold border-b border-gray-200 pb-3">{title}</h2>
            <dl className="typo-body2-medium grid grid-cols-[58px_minmax(0,1fr)] gap-2">
              {rows.map(([label, value]) => (
                <div className="contents" key={label}>
                  <dt className="text-gray-600">{label}</dt>
                  <dd className={label === "환불 금액" ? "text-primary-500" : ""}>{value}</dd>
                </div>
              ))}
            </dl>
          </article>
        ))}
        {!item.refundedAt && (
          <div className="rounded-medium p-medium flex items-center gap-4 bg-gray-100">
            <DepositMoneyIcon size={24} />
            <div>
              <div className="typo-body2-medium flex flex-wrap items-center gap-2">
                {item.bankName} {item.accountNumber}
                <button
                  type="button"
                  aria-label="계좌번호 복사"
                  className="cursor-pointer"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(item.accountNumber);
                      setCopied(true);
                    } catch {
                      setCopied(false);
                    }
                  }}
                >
                  <CopyIcon size={16} />
                </button>
              </div>
              <p className="typo-caption1-medium mt-1 text-gray-600">
                예금주명 : {item.accountHolder}
              </p>
              {copied && (
                <p role="status" className="typo-caption1-medium">
                  복사됐어요.
                </p>
              )}
            </div>
          </div>
        )}
        {!item.refundedAt && (
          <Button
            className="mt-auto mb-8 cursor-pointer"
            onClick={() => {
              setConfirm(true);
              setNotice(false);
            }}
          >
            환불 완료 처리
          </Button>
        )}
      </section>
      {confirm && (
        <AdminConfirm
          title="환불 완료 처리"
          label="완료 처리"
          onClose={() => setConfirm(false)}
          onConfirm={() => setNotice(true)}
          notice={notice ? "환불 API 연동 준비 중이에요." : undefined}
        >
          <p className="typo-body2-medium text-center text-gray-600">
            고객에게 환불액을 송금하셨나요?
          </p>
          <AdminRows
            rows={[
              ["예약 번호", String(Math.abs(item.reservationId)).padStart(6, "0")],
              ["고객명", item.customerName],
              ["환불액", formatWon(item.refundPrice)],
            ]}
          />
        </AdminConfirm>
      )}
    </main>
  );
}
