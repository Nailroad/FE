import type { ShopApprovalStatus } from "@/types/shop";

export type AdminShopListItem = {
  shopId: number;
  shopName: string;
  shopPhone: string;
  shopAddress: string;
  detailAddress: string | null;
  approvalStatus: ShopApprovalStatus;
};

export type AdminShopDetail = AdminShopListItem & {
  shopOwnerPhone: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  rejectReason: string | null;
  appliedAt: string;
};

export type AdminShopList = {
  totalCount: number;
  shops: AdminShopListItem[];
};
