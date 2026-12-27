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
  likeCount: 0,
  isLiked: false,
};

// TODO(mock): 서버에 데이터가 생기면 삭제
export const MOCK_PREVIEW_SHOPS: ShopListItem[] = [
  {
    shopId: MOCK_PREVIEW_SHOP.shopId,
    shopName: MOCK_PREVIEW_SHOP.shopName,
    shopAddress: MOCK_PREVIEW_SHOP.shopAddress,
    latitude: MOCK_PREVIEW_SHOP.latitude,
    longitude: MOCK_PREVIEW_SHOP.longitude,
    status: MOCK_PREVIEW_SHOP.status,
    imageUrls: MOCK_PREVIEW_SHOP.imageUrls,
    averageRating: MOCK_PREVIEW_SHOP.averageRating,
    reviewCount: MOCK_PREVIEW_SHOP.reviewCount,
    isLiked: MOCK_PREVIEW_SHOP.isLiked,
  },
];
