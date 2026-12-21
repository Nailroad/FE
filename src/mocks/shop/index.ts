/** 샵 상세 목업. TODO: 샵 상세 / 디자인 / 디자이너 / 리뷰 API 나오면 교체 */

import { MOCK_DESIGNS } from "@/mocks/designs";
import nail1 from "@/mocks/home/nail-1.png";
import nail3 from "@/mocks/home/nail-3.png";
import nail4 from "@/mocks/home/nail-4.png";
import shop1 from "@/mocks/my/shop-1.png";
import shop2 from "@/mocks/my/shop-2.png";
import shop3 from "@/mocks/my/shop-3.png";
import shop4 from "@/mocks/my/shop-4.png";
import type { DayHours, DayOfWeek, ShopDetail, ShopListItem } from "@/types/shop";

const WEEKDAY_HOURS: DayHours = { closed: false, opensAt: "11:00:00", closesAt: "22:00:00" };

const BUSINESS_HOURS: Record<DayOfWeek, DayHours> = {
  MONDAY: WEEKDAY_HOURS,
  TUESDAY: WEEKDAY_HOURS,
  WEDNESDAY: WEEKDAY_HOURS,
  THURSDAY: WEEKDAY_HOURS,
  FRIDAY: WEEKDAY_HOURS,
  SATURDAY: { closed: false, opensAt: "10:00:00", closesAt: "20:00:00" },
  SUNDAY: { closed: true },
};

const REVIEW_TEXT =
  "리뷰입니다 리뷰입니다리뷰입니다리뷰입니다리뷰입니다리뷰입니다리뷰입니다리뷰입니다리뷰입니다리뷰입니다";

export const MOCK_SHOP_DETAILS: ShopDetail[] = [
  {
    shopId: 1,
    shopName: "오늘네일",
    shopPhone: "0212345678",
    shopAddress: "서울 마포구 와우산로 94",
    detailAddress: "2층",
    latitude: 37.5551,
    longitude: 126.9245,
    location: "서울 마포구",
    status: "OPERATING",
    businessHours: BUSINESS_HOURS,
    facilities: ["PARKING_AVAILABLE", "WIFI", "PET_FRIENDLY"],
    imageUrls: [shop1.src, shop2.src, shop3.src, shop4.src],
    introduction: "뭐뭐한 매장입니다~",
    events: [
      {
        name: "첫방문 할인",
        discountType: "PERCENT",
        discountValue: 10,
        description: "어떤 할인인지 상세한 할인 내용 중복 불가 등",
      },
      {
        name: "수험생 할인",
        discountType: "PERCENT",
        discountValue: 10,
        description: "어떤 할인인지 상세한 할인 내용 중복 불가 등",
      },
    ],
    prices: [
      { shopPriceId: 1, serviceName: "기본 젤네일", servicePrice: 68000 },
      { shopPriceId: 2, serviceName: "자석젤", servicePrice: 78000 },
      { shopPriceId: 3, serviceName: "파츠", servicePrice: 78000 },
      { shopPriceId: 4, serviceName: "원컬러", servicePrice: 78000 },
    ],
    averageRating: 4.97,
    reviewCount: 1298,
    isLiked: true,
    likeCount: 134,
    stations: [
      { line: "2", name: "신촌역", distance: 400 },
      { line: "6", name: "상수역", distance: 650 },
    ],
    designs: MOCK_DESIGNS.slice(0, 8),
    designers: [
      {
        designerId: 1,
        name: "서연",
        profileImageUrl: null,
        description: "뭐를 잘하는 디자이너입니다 인기가 엄청 많아요",
        specialties: ["특기", "잘하는거"],
      },
      {
        designerId: 2,
        name: "민지",
        profileImageUrl: null,
        description: "뭐를 잘하는 디자이너입니다 인기가 엄청 많아요",
        specialties: ["특기", "잘하는거"],
      },
    ],
    reviews: [
      { id: 1, nickname: "익명의 사자", rating: 5, imageUrls: [nail1.src, nail3.src, nail4.src], content: REVIEW_TEXT },
      { id: 2, nickname: "익명의 고양이", rating: 4, imageUrls: [nail3.src], content: REVIEW_TEXT },
      { id: 3, nickname: "익명의 토끼", rating: 5, imageUrls: [], content: REVIEW_TEXT },
    ],
    ratingCounts: [24, 4, 3, 2, 1],
  },
];

export const findMockShopDetail = (shopId: number) =>
  MOCK_SHOP_DETAILS.find((shop) => shop.shopId === shopId) ??
  // 목록의 다른 샵을 눌러도 상세가 보이게 첫 샵 내용에 이름 / 위치만 바꿔서 보여줌
  (() => {
    const item = MOCK_SHOPS.find((shop) => shop.shopId === shopId);
    if (!item) return undefined;
    const { likeCount, ...rest } = item;
    return { ...MOCK_SHOP_DETAILS[0], ...rest, likeCount };
  })();

/** 샵 목록 목업 (홍대 근처). TODO: GET /shops 연결 */
export const MOCK_SHOPS: ShopListItem[] = [
  { shopId: 1, shopName: "오늘네일", shopAddress: "마포구 와우산로 94", latitude: 37.5551, longitude: 126.9245, status: "OPERATING", imageUrls: [shop1.src, shop2.src, shop3.src], averageRating: 4.97, reviewCount: 1298, isLiked: true, likeCount: 134 },
  { shopId: 2, shopName: "뷰티네일", shopAddress: "마포구 어울마당로 65", latitude: 37.5547, longitude: 126.9213, status: "OPERATING", imageUrls: [shop2.src, shop3.src, shop4.src], averageRating: 4.8, reviewCount: 532, isLiked: false, likeCount: 20 },
  { shopId: 3, shopName: "손샘물", shopAddress: "마포구 잔다리로 32", latitude: 37.5523, longitude: 126.9198, status: "PAUSED", imageUrls: [shop3.src, shop4.src, shop1.src], averageRating: 4.3, reviewCount: 87, isLiked: false, likeCount: 8 },
  { shopId: 4, shopName: "네일스카이", shopAddress: "마포구 양화로 160", latitude: 37.5568, longitude: 126.9236, status: "OPERATING", imageUrls: [shop4.src, shop1.src, shop2.src], averageRating: 4.6, reviewCount: 241, isLiked: true, likeCount: 56 },
  { shopId: 5, shopName: "인디고네일", shopAddress: "마포구 동교로 194", latitude: 37.5579, longitude: 126.9268, status: "OPERATING", imageUrls: [shop1.src, shop3.src, shop4.src], averageRating: 4.9, reviewCount: 760, isLiked: false, likeCount: 77 },
  { shopId: 6, shopName: "치유네일", shopAddress: "마포구 서교동 395", latitude: 37.5531, longitude: 126.9282, status: "PAUSED", imageUrls: [shop2.src, shop4.src, shop1.src], averageRating: 4.1, reviewCount: 45, isLiked: false, likeCount: 3 },
];
