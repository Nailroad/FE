import type {
  AdminDepositItem,
  AdminEstimateDetail,
  AdminEstimateItem,
  AdminEventItem,
  AdminMagazineItem,
  AdminPortfolioImage,
  AdminPortfolioShop,
  AdminRefundItem,
  AdminReservationDetail,
  AdminReviewDesign,
} from "@/types/adminManagement";

import contentImage from "./content.png";
import bannerImage from "./event-banner.png";
import eventDetailImage from "./event-detail.png";
import portfolioImage from "./portfolio.png";
import reviewImage from "./review.png";

// TODO(mock): 서버에 데이터가 생기면 삭제
export const portfolioShops: AdminPortfolioShop[] = [
  { shopId: -1, shopName: "오늘네일", shopAddress: "서울 관악구 남부순환로 1800", imageCount: 6 },
  { shopId: -2, shopName: "온리네일", shopAddress: "서울 마포구 월드컵로 100", imageCount: 3 },
  { shopId: -3, shopName: "예시 네일", shopAddress: "서울 서대문구", imageCount: 3 },
];

export const portfolioImages: AdminPortfolioImage[] = portfolioShops.flatMap((shop, index) =>
  Array.from({ length: shop.imageCount }, (_, i) => ({
    designId: -(index * 100 + i + 1),
    shopId: shop.shopId,
    imageUrl: portfolioImage.src,
    visible: i % 4 !== 3,
  })),
);

export const reviewDesigns: AdminReviewDesign[] = portfolioImages.map((image, index) => ({
  ...image,
  shopName: portfolioShops.find((shop) => shop.shopId === image.shopId)!.shopName,
  imageUrl: reviewImage.src,
  thumbnailUrl: image.imageUrl,
  reviewed: index >= 3,
  category: ["자석"],
  shape: ["마운틴 피크"],
  color: ["퍼플", "투명"],
  hashtag: ["#발레코어네일"],
}));

const bank = { bankName: "예시은행", accountNumber: "0000000000", accountHolder: "예시 예금주" };
const date = "2026-12-20T13:00:00";
export type DepositPreview = AdminDepositItem & {
  status: "WAITING" | "CHECK" | "CONFIRMED";
  settled: boolean;
};
export const deposits: DepositPreview[] = [
  {
    ...bank,
    reservationId: -1,
    customerName: "김지우",
    shopName: "네일샵 A",
    earlyPartner: true,
    startsAt: date,
    depositPrice: 20000,
    depositDueAt: "2026-12-19T13:00:00",
    feePrice: 0,
    paymentPrice: 20000,
    paidAt: null,
    status: "CHECK",
    settled: false,
  },
  {
    ...bank,
    reservationId: -2,
    customerName: "김지우",
    shopName: "네일샵 A",
    earlyPartner: true,
    startsAt: date,
    depositPrice: 20000,
    depositDueAt: "2026-12-19T13:00:00",
    feePrice: 0,
    paymentPrice: 20000,
    paidAt: null,
    status: "WAITING",
    settled: false,
  },
  {
    ...bank,
    reservationId: -3,
    customerName: "김지우",
    shopName: "네일샵 A",
    earlyPartner: true,
    startsAt: date,
    depositPrice: 20000,
    depositDueAt: "2026-12-19T13:00:00",
    feePrice: 0,
    paymentPrice: 20000,
    paidAt: date,
    status: "CONFIRMED",
    settled: false,
  },
  {
    ...bank,
    reservationId: -4,
    customerName: "김지우",
    shopName: "네일샵 A",
    earlyPartner: false,
    startsAt: date,
    depositPrice: 20000,
    depositDueAt: "2026-12-19T13:00:00",
    feePrice: 2000,
    paymentPrice: 18000,
    paidAt: date,
    status: "CONFIRMED",
    settled: true,
  },
];

export const refunds: AdminRefundItem[] = [
  {
    ...bank,
    reservationId: -5,
    customerName: "김지우",
    customerPhone: "010-0000-0000",
    shopName: "무슨샵",
    confirmed: true,
    startsAt: date,
    cancelledAt: "2026-12-17T13:00:00",
    cancelReason: "고객 개인 사정",
    refundBasis: "시술 2일 전까지 취소",
    depositVerified: true,
    refundPrice: 20000,
    refundedAt: null,
  },
  {
    ...bank,
    reservationId: -6,
    customerName: "김지우",
    customerPhone: "010-0000-0000",
    shopName: "무슨샵",
    confirmed: true,
    startsAt: date,
    cancelledAt: "2026-12-17T13:00:00",
    cancelReason: "고객 개인 사정",
    refundBasis: "시술 2일 전까지 취소",
    depositVerified: true,
    refundPrice: 20000,
    refundedAt: date,
  },
];

export const events: AdminEventItem[] = [
  {
    eventId: -1,
    title: "겨울 네일 추천 이벤트",
    imageUrl: bannerImage.src,
    detailImages: [{ imageKey: "mock-event-detail", imageUrl: eventDetailImage.src }],
    startDate: "2026-12-01",
    endDate: "2026-12-31",
    displayOrder: 1,
    visible: true,
    shopId: null,
  },
  {
    eventId: -2,
    title: "어떤이름의 제목 배너",
    imageUrl: contentImage.src,
    detailImages: [],
    startDate: "2026-12-01",
    endDate: "2026-12-31",
    displayOrder: 2,
    visible: false,
    shopId: null,
  },
];
export const magazines: AdminMagazineItem[] = [
  {
    magazineId: -1,
    title: "겨울 네일 추천 이벤트",
    content: "겨울에 어울리는 네일 디자인을 소개합니다.",
    images: Array.from({ length: 3 }, (_, index) => ({
      imageKey: "mock-magazine-" + index,
      imageUrl: portfolioImage.src,
    })),
    visible: true,
    createdAt: "2026-12-15",
  },
  {
    magazineId: -2,
    title: "어떤이름의 매거진",
    content: "매거진 본문 예시입니다.",
    images: [{ imageKey: "mock-magazine-cover", imageUrl: contentImage.src }],
    visible: false,
    createdAt: "2026-12-15",
  },
];

const estimateBase = {
  customerName: "김지우",
  createdAt: "2026-12-15T09:00:00",
  requestedShopCount: 5,
};
export const estimates: AdminEstimateItem[] = [
  { ...estimateBase, estimateId: -1, status: "REQUESTED", answeredShopCount: 0 },
  { ...estimateBase, estimateId: -2, status: "ARRIVED", answeredShopCount: 2 },
  { ...estimateBase, estimateId: -3, status: "RESERVED", answeredShopCount: 3 },
  { ...estimateBase, estimateId: -4, status: "EXPIRED", answeredShopCount: 0 },
];
export const estimateDetails: AdminEstimateDetail[] = estimates.map((item) => ({
  estimateId: item.estimateId,
  status: item.status,
  customerName: item.customerName,
  createdAt: item.createdAt,
  imageUrl: contentImage.src,
  region: "마포구",
  extensionRequired: false,
  removalType: "DIFFERENT_SALON",
  preferredDates: ["2026-12-20", "2026-12-21"],
  shops: Array.from({ length: item.requestedShopCount }, (_, i) => ({
    shopName: "네일샵 " + String.fromCharCode(65 + i),
    status:
      i < item.answeredShopCount ? "ANSWERED" : item.status === "EXPIRED" ? "EXPIRED" : "PENDING",
    price: i < item.answeredShopCount ? 65000 : null,
    durationTimes: i < item.answeredShopCount ? 90 : null,
  })),
}));

const reservationBase = {
  customerName: "김지우",
  shopName: "오늘네일",
  startsAt: date,
  price: 65000,
  customerPhone: "010-0000-0000",
  shopPhone: "010-0000-1001",
  designerName: "수연",
  durationTimes: 90,
  estimateId: -1,
  payment: null,
  cancelledBy: null,
  cancelReason: null,
  rejectReason: null,
};
export const reservations: AdminReservationDetail[] = [
  { ...reservationBase, reservationId: -1, status: "REQUESTED" },
  { ...reservationBase, reservationId: -2, status: "DEPOSIT_PENDING" },
  { ...reservationBase, reservationId: -3, status: "CONFIRMED" },
  { ...reservationBase, reservationId: -4, status: "COMPLETED" },
];
