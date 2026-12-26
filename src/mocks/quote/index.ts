import { DEFAULT_MAP_CENTER } from "@/components/quote/map/defaultCenter";
import type { EstimateCandidateShop } from "@/types/estimate";
import type { ShopListItem } from "@/types/shop";

export const MOCK_DEFAULT_CENTER = DEFAULT_MAP_CENTER;

// TODO(mock): 서버에 데이터가 생기면 삭제
export const MOCK_QUOTE_SHOPS: ShopListItem[] = [
  {
    shopId: -1,
    shopName: "예시 네일샵",
    shopAddress: "서울 마포구 와우산로",
    latitude: 37.5551,
    longitude: 126.9245,
    status: "OPERATING",
    imageUrls: [],
    averageRating: 0,
    reviewCount: 0,
    isLiked: false,
  },
  {
    shopId: -2,
    shopName: "예시 홍대 네일샵",
    shopAddress: "서울 마포구 어울마당로",
    latitude: 37.5522,
    longitude: 126.9221,
    status: "OPERATING",
    imageUrls: [],
    averageRating: 0,
    reviewCount: 0,
    isLiked: false,
  },
];

// TODO(mock): 서버에 데이터가 생기면 삭제
export const MOCK_QUOTE_CANDIDATES: EstimateCandidateShop[] = MOCK_QUOTE_SHOPS.map((shop) => ({
  shopId: shop.shopId,
  shopName: shop.shopName,
  shopAddress: shop.shopAddress,
  latitude: shop.latitude,
  longitude: shop.longitude,
  imageUrls: shop.imageUrls,
  distanceKm: 0,
  businessHours: {},
  requestable: false,
}));
