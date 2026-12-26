import type { AdminShopListItem } from "@/types/admin";
import type { ShopApprovalStatus } from "@/types/shop";

export const APPROVAL_LABELS: Record<ShopApprovalStatus, string> = {
  PENDING: "승인 대기",
  NEEDS_REVISION: "수정 필요",
  APPROVED: "승인 완료",
  REJECTED: "반려",
};

const BADGE_STYLES: Record<ShopApprovalStatus, string> = {
  PENDING: "bg-[#f8efdb] text-[#ad6800]",
  NEEDS_REVISION: "bg-[#f8efdb] text-[#ad6800]",
  APPROVED: "bg-blue-100 text-blue-700",
  REJECTED: "bg-red-100 text-red-700",
};

type Props = {
  shop: AdminShopListItem;
  onDetail: () => void;
  onApprove: () => void;
  onReject: () => void;
};

export function ApprovalBadge({ status }: { status: ShopApprovalStatus }) {
  return (
    <span className={"typo-caption1-medium rounded-small px-2 py-1 " + BADGE_STYLES[status]}>
      {APPROVAL_LABELS[status]}
    </span>
  );
}

export default function ShopApprovalCard({ shop, onDetail, onApprove, onReject }: Props) {
  return (
    <article className="rounded-medium2 p-medium flex flex-col gap-3 border border-gray-200 bg-white">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onDetail}
          className="typo-heading2-semibold min-w-0 cursor-pointer text-left"
        >
          {shop.shopName}
        </button>
        <ApprovalBadge status={shop.approvalStatus} />
      </div>
      <dl className="typo-body2-medium grid grid-cols-[48px_minmax(0,1fr)] gap-x-3 gap-y-1.5">
        <dt className="typo-body2-semibold text-gray-600">연락처</dt>
        <dd>{shop.shopPhone}</dd>
        <dt className="typo-body2-semibold text-gray-600">주소</dt>
        <dd>{[shop.shopAddress, shop.detailAddress].filter(Boolean).join(", ")}</dd>
      </dl>
      {shop.approvalStatus === "PENDING" && (
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onApprove}
            className="typo-body1-semibold rounded-medium bg-primary-500 h-[46px] cursor-pointer text-white"
          >
            승인
          </button>
          <button
            type="button"
            onClick={onReject}
            className="typo-body1-semibold rounded-medium h-[46px] cursor-pointer border border-gray-300"
          >
            반려
          </button>
        </div>
      )}
    </article>
  );
}
