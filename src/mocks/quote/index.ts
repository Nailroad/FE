import type { StaticImageData } from "next/image";

import type { LatLng } from "@/components/quote/map/KakaoMap";
import nail1 from "@/mocks/home/nail-1.png";
import nail3 from "@/mocks/home/nail-3.png";
import nail4 from "@/mocks/home/nail-4.png";

/** 기본 위치: 홍익대 홍문관 */
export const MOCK_DEFAULT_CENTER: LatLng = { lat: 37.5536, lng: 126.9262 };

export type MockQuoteShop = LatLng & {
  id: number;
  name: string;
  address: string;
  image: StaticImageData;
  isOpen: boolean;
  rating: number;
  reviewCount: number;
};

/** 가짜 샵 (실제 없음). 반경 테스트용으로 1km 안 3곳, 1~3km 1곳, 3~5km 1곳 */
export const MOCK_QUOTE_SHOPS: MockQuoteShop[] = [
  {
    id: 1,
    name: "손샘물",
    address: "마포구 와우산로 94",
    lat: 37.5551,
    lng: 126.9245,
    image: nail1,
    isOpen: true,
    rating: 4.97,
    reviewCount: 1298,
  },
  {
    id: 2,
    name: "네일라운지 홍대",
    address: "마포구 어울마당로 65",
    lat: 37.5522,
    lng: 126.9221,
    image: nail3,
    isOpen: true,
    rating: 4.8,
    reviewCount: 532,
  },
  {
    id: 3,
    name: "젤리네일",
    address: "마포구 잔다리로 31",
    lat: 37.5508,
    lng: 126.9289,
    image: nail4,
    isOpen: false,
    rating: 4.5,
    reviewCount: 87,
  },
  {
    id: 4,
    name: "신촌 핑크네일",
    address: "서대문구 명물길 42",
    lat: 37.5571,
    lng: 126.948,
    image: nail1,
    isOpen: true,
    rating: 4.3,
    reviewCount: 214,
  },
  {
    id: 5,
    name: "합정 오브제네일",
    address: "마포구 양화로 45",
    lat: 37.54,
    lng: 126.89,
    image: nail3,
    isOpen: true,
    rating: 4.6,
    reviewCount: 301,
  },
];
