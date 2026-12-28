"use client";

import Image from "next/image";
import { useState } from "react";

import { adminShop, adminShops, approveShop, rejectShop } from "@/apis/admin";
import nailroadLogo from "@/assets/icons/nailroad-logo.svg";
import ShopApprovalCard, { ApprovalBadge } from "@/components/admin/ShopApprovalCard";
import ShopRejectSheet from "@/components/admin/ShopRejectSheet";
import ContentNotice from "@/components/common/ContentNotice";
import MyDialog from "@/components/my/MyDialog";
import { useAdminAction, useAdminQuery } from "@/hooks/useAdminQueries";
import type { ShopApprovalStatus } from "@/types/shop";

import { AdminConfirm } from "./AdminControls";

const FILTERS = [
  { value: "ALL", label: "전체" },
  { value: "PENDING", label: "승인 대기" },
  { value: "APPROVED", label: "승인 완료" },
  { value: "REJECTED", label: "반려" },
] as const;

type Filter = "ALL" | ShopApprovalStatus;

export default function ShopApprovalScreen() {
  const [filter, setFilter] = useState<Filter>("ALL");
  const [rejectId, setRejectId] = useState<number | null>(null);
  const [detailId, setDetailId] = useState<number | null>(null);
  const [approveId, setApproveId] = useState<number | null>(null);
  const list = useAdminQuery(["shops", filter], (token) =>
    adminShops(token, filter === "ALL" ? undefined : filter),
  );
  const detailQuery = useAdminQuery(
    ["shop", detailId],
    (token) => adminShop(token, detailId!),
    detailId !== null,
  );
  const approve = useAdminAction((token, id: number) => approveShop(token, id));
  const reject = useAdminAction((token, input: { id: number; reason: string }) =>
    rejectShop(token, input.id, input.reason),
  );
  const shops = list.data?.shops ?? [];
  const detail = detailQuery.data;

  return (
    <main className="flex flex-1 flex-col">
      <header className="px-medium flex h-14 items-center">
        <Image src={nailroadLogo} alt="Nailroad" width={104} height={38} unoptimized />
      </header>
      <section aria-label="샵 입점 신청" className="px-medium flex flex-col gap-3 pt-5">
        <div
          className="grid h-[42px] grid-cols-4 rounded-full border border-gray-300 p-1"
          aria-label="입점 신청 상태"
        >
          {FILTERS.map(({ value, label }) => (
            <button
              type="button"
              key={value}
              aria-pressed={filter === value}
              onClick={() => {
                setFilter(value);
              }}
              className={
                "typo-body2-medium cursor-pointer rounded-full " +
                (filter === value ? "bg-gray-900 text-white" : "text-gray-600")
              }
            >
              {label}
            </button>
          ))}
        </div>
        <div className="px-1">
          <p className="typo-body2-medium text-gray-600">총 {shops.length}건</p>
        </div>
        {list.isPending ? (
          <ContentNotice loading message="불러오는 중이에요." />
        ) : list.isError ? (
          <ContentNotice error message={list.error.message} onRetry={() => void list.refetch()} />
        ) : shops.length === 0 ? (
          <ContentNotice message="해당 상태의 입점 신청이 없어요." />
        ) : (
          <div className="flex flex-col gap-3">
            {shops.map((shop) => (
              <ShopApprovalCard
                key={shop.shopId}
                shop={shop}
                onDetail={() => setDetailId(shop.shopId)}
                onApprove={() => {
                  approve.reset();
                  setApproveId(shop.shopId);
                }}
                onReject={() => {
                  reject.reset();
                  setRejectId(shop.shopId);
                }}
              />
            ))}
          </div>
        )}
      </section>
      {rejectId !== null && (
        <ShopRejectSheet
          onDismiss={() => setRejectId(null)}
          loading={reject.isPending}
          error={reject.error?.message}
          onReject={(reason) =>
            reject.mutate({ id: rejectId, reason }, { onSuccess: () => setRejectId(null) })
          }
        />
      )}
      {approveId !== null && (
        <AdminConfirm
          title="입점을 승인하시겠습니까?"
          label="승인"
          onClose={() => setApproveId(null)}
          loading={approve.isPending}
          notice={approve.error?.message}
          onConfirm={() => approve.mutate(approveId, { onSuccess: () => setApproveId(null) })}
        />
      )}
      {detailId !== null && !detail && (
        <MyDialog label="입점 신청 상세" onDismiss={() => setDetailId(null)}>
          <ContentNotice
            loading={detailQuery.isPending}
            error={detailQuery.isError}
            message={detailQuery.error?.message ?? "불러오는 중이에요."}
            onRetry={detailQuery.isError ? () => void detailQuery.refetch() : undefined}
          />
        </MyDialog>
      )}
      {detailId !== null && detail && (
        <MyDialog label="입점 신청 상세" onDismiss={() => setDetailId(null)}>
          <div className="p-medium flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="typo-heading2-semibold">{detail.shopName}</h2>
              <ApprovalBadge status={detail.approvalStatus} />
            </div>
            <dl className="typo-body2-medium grid grid-cols-[100px_minmax(0,1fr)] gap-2">
              <dt className="text-gray-600">매장 연락처</dt>
              <dd>{detail.shopPhone}</dd>
              <dt className="text-gray-600">개인 연락처</dt>
              <dd>{detail.shopOwnerPhone}</dd>
              <dt className="text-gray-600">주소</dt>
              <dd>{[detail.shopAddress, detail.detailAddress].filter(Boolean).join(", ")}</dd>
              <dt className="text-gray-600">은행</dt>
              <dd>{detail.bankName}</dd>
              <dt className="text-gray-600">계좌번호</dt>
              <dd>{detail.accountNumber}</dd>
              <dt className="text-gray-600">예금주</dt>
              <dd>{detail.accountHolder}</dd>
              {detail.rejectReason && (
                <>
                  <dt className="text-gray-600">반려 사유</dt>
                  <dd>{detail.rejectReason}</dd>
                </>
              )}
            </dl>
            <button
              type="button"
              onClick={() => setDetailId(null)}
              className="typo-body1-semibold rounded-medium2 h-[46px] cursor-pointer border border-gray-300"
            >
              닫기
            </button>
          </div>
        </MyDialog>
      )}
    </main>
  );
}
