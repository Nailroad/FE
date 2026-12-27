import type { AdminShopDetail, AdminShopList } from "@/types/admin";

const shopDefaults = {
  shopPhone: "010-0000-1001",
  shopOwnerPhone: "010-0000-0000",
  shopAddress: "서울 관악구 남부순환로 1800",
  detailAddress: "2층 201호",
  bankName: "예시은행",
  accountNumber: "0000000000",
  accountHolder: "예시 예금주",
  appliedAt: "2026-12-26T09:00:00",
  rejectReason: null,
};

export const adminShopDetails: AdminShopDetail[] = [
  { ...shopDefaults, shopId: -1, shopName: "오늘네일", approvalStatus: "PENDING" },
  { ...shopDefaults, shopId: -2, shopName: "오늘네일", approvalStatus: "PENDING" },
  { ...shopDefaults, shopId: -3, shopName: "오늘네일", approvalStatus: "PENDING" },
  { ...shopDefaults, shopId: -4, shopName: "오늘네일", approvalStatus: "PENDING" },
  { ...shopDefaults, shopId: -5, shopName: "예시 네일샵", approvalStatus: "APPROVED" },
  {
    ...shopDefaults,
    shopId: -6,
    shopName: "예시 네일샵",
    approvalStatus: "REJECTED",
    rejectReason: "신청 정보를 확인해 주세요.",
  },
];

// TODO(mock): 서버에 데이터가 생기면 삭제
export const adminShopList: AdminShopList = {
  totalCount: adminShopDetails.length,
  shops: adminShopDetails.map(
    ({ shopId, shopName, shopPhone, shopAddress, detailAddress, approvalStatus }) => ({
      shopId,
      shopName,
      shopPhone,
      shopAddress,
      detailAddress,
      approvalStatus,
    }),
  ),
};
