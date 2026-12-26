import type { ShopBasicInfo, ShopDesigner, ShopMenu, ShopPhoto } from "@/components/owner/shopInfo";
import nail1 from "@/mocks/home/nail-1.png";
import nail3 from "@/mocks/home/nail-3.png";
import nail4 from "@/mocks/home/nail-4.png";

/** 회원가입 때 입력한 사장님 연락처 (샵 정보에서는 보기만) */
export const MOCK_OWNER_PHONE = "010-1234-5678";

/** 회원가입 때 입력한 샵 주소 (홍문관 근처, 가짜) */
export const MOCK_SHOP_LOCATION = {
  address: "서울 마포구 와우산로 94",
  lat: 37.5536,
  lng: 126.9262,
};

/** 가까운 지하철역. TODO: 백엔드 Swagger 보고 교체 */
export const MOCK_NEARBY_STATIONS = [
  { line: "2", name: "홍대입구역", distance: 400 },
  { line: "6", name: "상수역", distance: 650 },
];

/** 샵 정보 수정 화면 처음 값 (등록 완료된 샵). TODO: 내 샵 조회 API 나오면 교체 */
export const MOCK_SHOP_INFO: {
  basic: ShopBasicInfo;
  menus: ShopMenu[];
  portfolio: ShopPhoto[];
  designers: ShopDesigner[];
} = {
  basic: {
    photos: [{ id: "shop-photo-1", src: nail1.src }],
    isOpen: true,
    // 일요일만 휴무 → "요일별 영업시간 설정됨"
    hours: {
      MONDAY: { closed: false, open: "10:00", close: "20:00" },
      TUESDAY: { closed: false, open: "10:00", close: "20:00" },
      WEDNESDAY: { closed: false, open: "10:00", close: "20:00" },
      THURSDAY: { closed: false, open: "10:00", close: "20:00" },
      FRIDAY: { closed: false, open: "10:00", close: "20:00" },
      SATURDAY: { closed: false, open: "11:00", close: "18:00" },
      SUNDAY: { closed: true },
    },
    ownerPhone: MOCK_OWNER_PHONE,
    storePhone: "0212345678",
    intro: "홍대입구역 근처 1인 네일샵이에요.",
    events: [
      {
        id: "event-1",
        name: "첫방문 할인",
        discountType: "percent",
        discount: 10,
        description: "첫 방문 고객 대상",
      },
    ],
    facilities: ["wifi", "card"],
    location: MOCK_SHOP_LOCATION,
  },
  menus: [
    { id: "menu-1", name: "젤 원컬러", price: 50000 },
    { id: "menu-2", name: "젤 아트", price: 70000 },
  ],
  portfolio: [
    { id: "portfolio-1", src: nail3.src },
    { id: "portfolio-2", src: nail4.src },
  ],
  designers: [
    {
      id: "designer-1",
      name: "서연",
      intro: "젤 아트 전문 디자이너예요.",
      specialties: ["젤아트"],
    },
  ],
};
