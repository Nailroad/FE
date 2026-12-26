"use client";

import Image from "next/image";
import { useState } from "react";

import nailroadLogo from "@/assets/icons/nailroad-logo.svg";
import ShopApprovalCard, { ApprovalBadge } from "@/components/admin/ShopApprovalCard";
import ShopRejectSheet from "@/components/admin/ShopRejectSheet";
import ContentNotice from "@/components/common/ContentNotice";
import MyDialog from "@/components/my/MyDialog";
import { adminShopDetails, adminShopList } from "@/mocks/admin/shops";
import type { AdminShopDetail } from "@/types/admin";
import type { ShopApprovalStatus } from "@/types/shop";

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
  const [detail, setDetail] = useState<AdminShopDetail | null>(null);
  const [notice, setNotice] = useState(false);
  const shops =
    filter === "ALL"
      ? adminShopList.shops
      : adminShopList.shops.filter((shop) => shop.approvalStatus === filter);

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
                setNotice(false);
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
          {notice && (
            <p role="status" className="typo-caption1-medium mt-1 text-gray-600">
              승인 API 연동 준비 중이에요.
            </p>
          )}
        </div>
        {shops.length === 0 ? (
          <ContentNotice message="해당 상태의 입점 신청이 없어요." />
        ) : (
          <div className="flex flex-col gap-3">
            {shops.map((shop) => (
              <ShopApprovalCard
                key={shop.shopId}
                shop={shop}
                onDetail={() =>
                  setDetail(adminShopDetails.find((item) => item.shopId === shop.shopId) ?? null)
                }
                onApprove={() => setNotice(true)}
                onReject={() => setRejectId(shop.shopId)}
              />
            ))}
          </div>
        )}
      </section>
      {rejectId !== null && <ShopRejectSheet onDismiss={() => setRejectId(null)} />}
      {detail && (
        <MyDialog label="입점 신청 상세" onDismiss={() => setDetail(null)}>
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
              onClick={() => setDetail(null)}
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
