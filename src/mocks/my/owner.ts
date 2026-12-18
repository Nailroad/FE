import type { OwnerShopState } from "@/components/my/OwnerMyContent";

export const MOCK_OWNER_APPLICATION_COOKIE = "nailroad-mock-owner-application";

// 인증 및 샵 상태 API 연동 전 마이페이지에서 확인할 수 있는 목 상태입니다.
export const mockOwnerShopStates: Readonly<Record<string, OwnerShopState>> = {
  pending: { status: "pending" },
  approved: { status: "approved" },
  "progress-1": { status: "registering", completedSteps: 1 },
  "progress-2": { status: "registering", completedSteps: 2 },
  "progress-3": { status: "registering", completedSteps: 3 },
  registered: { status: "registered" },
};

export const mockShopApplication = {
  shopName: "뷰티네일",
  personalPhone: "010-1234-5678",
  shopPhone: "050-1234-5678",
  accountNumber: "000-123-456788",
  address: "이화빌딩 301호",
};
