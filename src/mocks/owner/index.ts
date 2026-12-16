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
