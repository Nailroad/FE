/*
 * 사장님 페이지 - 샵 정보 등록 (1/4 ~ 4/4 공통)
 * 입력값 타입 - 섹션들이 주고받는 샵 정보 (팀원과 같이 사용)
 */

/** 매장 / 포트폴리오 사진. 새로 올린 사진은 file + 미리보기(blob:) URL */
export type ShopPhoto = { id: string; src: string; file?: File };

/** 이벤트: 퍼센트 할인 / 금액 할인 */
export type ShopEvent = {
  id: string;
  name: string;
  discountType: "percent" | "amount";
  /** 퍼센트(1~100) 또는 원 */
  discount: number;
  description: string;
};

/** 편의시설: 주차 / 와이파이 / 카드 결제 / 화장실 / 반려동물 / 휠체어 */
export type ShopFacility = "parking" | "wifi" | "card" | "restroom" | "pet" | "wheelchair";

/** 샵 정보 1/4 기본 정보 */
export type ShopBasicInfo = {
  photos: ShopPhoto[];
  /** 영업중 / 휴무중 */
  isOpen?: boolean;
  /** 회원가입 때 입력 (수정 불가) */
  ownerPhone: string;
  storePhone: string;
  intro: string;
  events: ShopEvent[];
  facilities: ShopFacility[];
  /** 회원가입 때 입력, 8443에서 수정 */
  location: { address: string; lat: number; lng: number };
};

/** 시술 메뉴 한 줄 (가격은 원, 아직 안 쓰면 undefined) */
export type ShopMenu = { id: string; name: string; price?: number };

/** 소속 디자이너 (사진은 선택) */
export type ShopDesigner = {
  id: string;
  name: string;
  photo?: ShopPhoto;
  intro: string;
  specialties: string[];
};

/** 기본 정보 필수값: 사진 1장 이상 + 영업정보 + 매장 연락처 + 매장 소개 (이벤트 · 편의시설은 선택) */
export const isBasicInfoValid = (basic: ShopBasicInfo) =>
  basic.photos.length > 0 &&
  basic.isOpen !== undefined &&
  basic.storePhone.length >= 9 &&
  !!basic.intro.trim();

/** 가격 정보 필수값: 메뉴명 + 가격을 다 쓴 줄이 1개 이상 */
export const hasValidMenu = (menus: ShopMenu[]) =>
  menus.some((menu) => menu.name.trim() && menu.price);
