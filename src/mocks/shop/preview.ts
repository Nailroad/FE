import type { ShopDetailResponse, ShopListItem } from "@/types/shop";

// TODO(mock): 서버에 데이터가 생기면 삭제
export const MOCK_PREVIEW_SHOP: ShopDetailResponse = {
  shopId: -10801,
  shopName: "예시 홍대 네일샵",
  shopAddress: "서울특별시 마포구 와우산로 94",
  detailAddress: null,
  latitude: 37.5536,
  longitude: 126.9262,
  location: "서울 마포구",
  shopPhone: "",
  status: "OPERATING",
  businessHours: {},
  facilities: [],
  imageUrls: [],
  introduction: null,
  events: [],
  prices: [],
  designers: [],
  averageRating: 0,
  reviewCount: 0,
  likeCount: 12,
  isLiked: false,
};

// TODO(mock): 서버에 데이터가 생기면 삭제
export const MOCK_PREVIEW_SHOP_DETAILS: ShopDetailResponse[] = [
  MOCK_PREVIEW_SHOP,
  {
    ...MOCK_PREVIEW_SHOP,
    shopId: -10802,
    shopName: "예시 홍대 휴무 샵",
    shopAddress: "서울특별시 마포구 와우산로 94",
    latitude: 37.554,
    longitude: 126.9264,
    status: "PAUSED",
    likeCount: 3,
  },
];

// TODO(mock): 서버에 데이터가 생기면 삭제
export const MOCK_PREVIEW_SHOPS: ShopListItem[] = MOCK_PREVIEW_SHOP_DETAILS.map((shop) => ({
  shopId: shop.shopId,
  shopName: shop.shopName,
  shopAddress: shop.shopAddress,
  latitude: shop.latitude,
  longitude: shop.longitude,
  status: shop.status,
  imageUrls: shop.imageUrls,
  averageRating: shop.averageRating,
  reviewCount: shop.reviewCount,
  isLiked: shop.isLiked,
}));
