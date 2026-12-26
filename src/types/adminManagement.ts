export type AdminPortfolioShop = {
  shopId: number;
  shopName: string;
  shopAddress: string;
  imageCount: number;
};
export type AdminPortfolioImage = {
  designId: number;
  shopId: number;
  imageUrl: string;
  visible: boolean;
};
export type AdminReviewDesign = AdminPortfolioImage & {
  shopName: string;
  reviewed: boolean;
  thumbnailUrl: string;
  category: string[];
  shape: string[];
  color: string[];
  hashtag: string[];
};

export type AdminDepositItem = {
  reservationId: number;
  customerName: string;
  shopName: string;
  earlyPartner: boolean;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  startsAt: string;
  depositPrice: number;
  depositDueAt: string;
  feePrice: number;
  paymentPrice: number;
  paidAt: string | null;
};
export type AdminRefundItem = {
  reservationId: number;
  customerName: string;
  customerPhone: string;
  shopName: string;
  confirmed: boolean;
  startsAt: string;
  cancelledAt: string;
  cancelReason: string;
  refundBasis: string;
  depositVerified: boolean;
  refundPrice: number;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  refundedAt: string | null;
};
export type AdminImage = { imageKey: string; imageUrl: string };
export type AdminEventItem = {
  eventId: number;
  title: string;
  imageUrl: string;
  detailImages: AdminImage[];
  startDate: string;
  endDate: string;
  displayOrder: number;
  visible: boolean;
  shopId: number | null;
};
export type AdminMagazineItem = {
  magazineId: number;
  title: string;
  content: string;
  images: AdminImage[];
  visible: boolean;
  createdAt: string;
};
export type AdminEstimateStatus = "RESERVED" | "ARRIVED" | "REQUESTED" | "DECLINED" | "EXPIRED";
export type AdminEstimateItem = {
  estimateId: number;
  customerName: string;
  createdAt: string;
  status: AdminEstimateStatus;
  answeredShopCount: number;
  requestedShopCount: number;
};
export type AdminEstimateDetail = {
  estimateId: number;
  status: AdminEstimateStatus;
  imageUrl: string;
  customerName: string;
  createdAt: string;
  region: string;
  extensionRequired: boolean;
  removalType: "NONE" | "SAME_SALON" | "DIFFERENT_SALON";
  preferredDates: string[];
  shops: {
    shopName: string;
    status: "ANSWERED" | "PENDING" | "DECLINED" | "EXPIRED";
    price: number | null;
    durationTimes: number | null;
  }[];
};
export type AdminReservationStatus =
  | "REQUESTED"
  | "DEPOSIT_PENDING"
  | "DEPOSIT_CONFIRMED"
  | "CONFIRMED"
  | "REJECTED"
  | "CHANGE_REQUESTED"
  | "CHANGED"
  | "CANCELLED"
  | "CANCELLED_UNPAID"
  | "COMPLETED";
export type AdminReservationItem = {
  reservationId: number;
  customerName: string;
  shopName: string;
  startsAt: string;
  price: number;
  status: AdminReservationStatus;
};
export type AdminReservationDetail = AdminReservationItem & {
  customerPhone: string;
  shopPhone: string;
  designerName: string;
  durationTimes: number;
  estimateId: number;
  payment: {
    depositVerifiedAt: string | null;
    feePrice: number;
    paymentPrice: number;
    paidAt: string | null;
  } | null;
  cancelledBy: "CUSTOMER" | "OWNER" | "ADMIN" | "SYSTEM" | null;
  cancelReason: string | null;
  rejectReason: string | null;
};
