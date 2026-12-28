/*
 * 사장님 페이지 - 샵 정보 등록 (1/4 ~ 4/4 공통)
 * 입력값 타입 - 섹션들이 주고받는 샵 정보 (팀원과 같이 사용)
 */

import type { DayOfWeek } from "@/types/shop";

/** 매장 / 포트폴리오 사진. 새로 올린 사진은 file + 미리보기(blob:) URL */
export type ShopPhoto = { id: string; src: string; file?: File; imageKey?: string };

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

/** 영업시간 요일 (월 ~ 일 순서) */
export const WEEK_DAYS: readonly { day: DayOfWeek; label: string }[] = [
  { day: "MONDAY", label: "월" },
  { day: "TUESDAY", label: "화" },
  { day: "WEDNESDAY", label: "수" },
  { day: "THURSDAY", label: "목" },
  { day: "FRIDAY", label: "금" },
  { day: "SATURDAY", label: "토" },
  { day: "SUNDAY", label: "일" },
];

/** 하루 영업시간. 시간은 "HH:mm", 휴무일이면 closed */
export type ShopDayHours = { closed: boolean; open?: string; close?: string };

/** 요일별 영업시간 (아직 안 정한 요일은 없음) */
export type ShopHours = Partial<Record<DayOfWeek, ShopDayHours>>;

/** 샵 정보 1/4 기본 정보 */
export type ShopBasicInfo = {
  photos: ShopPhoto[];
  /** 영업중 / 휴무중 */
  isOpen?: boolean;
  hours: ShopHours;
  /** 회원가입 때 입력 (수정 불가) */
  ownerPhone: string;
  storePhone: string;
  intro: string;
  events: ShopEvent[];
  facilities: ShopFacility[];
  /** 회원가입 때 입력, 8443에서 수정 */
  location: { address: string; geocodeAddress?: string; lat: number | null; lng: number | null };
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
export function getBasicInfoError(basic: ShopBasicInfo) {
  if (!basic.photos.length) return "매장 사진을 1장 이상 추가해주세요.";
  if (basic.isOpen === undefined) return "영업 상태를 선택해주세요.";
  if (!/^(?:(?:02|0[3-6][0-9]|050[0-9])[0-9]{3,4}|070[0-9]{4}|14|1[568][0-9]{2})[0-9]{4}$/.test(
    basic.storePhone.replaceAll("-", ""),
  )) return "매장 연락처 형식을 확인해주세요.";
  if (!basic.intro.trim() || basic.intro.trim().length > 200) return "매장 소개를 1~200자로 입력해주세요.";
  if (!Object.values(basic.hours).length || !Object.values(basic.hours).every(
    (day) => day.closed || (!!day.open && !!day.close && day.open !== day.close),
  )) return "영업시간의 오픈·마감 시간 또는 휴무일을 설정해주세요.";
  if (!basic.events.every(
    (event) =>
      event.name.trim() &&
      event.name.length <= 255 &&
      Number.isSafeInteger(event.discount) &&
      event.discount > 0 &&
      event.discount <= 2147483647 &&
      (event.discountType !== "percent" || event.discount <= 100) &&
      event.description.length <= 50,
  )) return "이벤트 이름, 할인 금액 또는 설명을 확인해주세요.";
  return null;
}

export const isBasicInfoValid = (basic: ShopBasicInfo) => getBasicInfoError(basic) === null;

/** 가격 정보 필수값: 메뉴명 + 가격을 다 쓴 줄이 1개 이상 */
export const hasValidMenu = (menus: ShopMenu[]) =>
  menus.some(isValidMenu) &&
  menus.every((menu) => !menu.name.trim() || menu.price === undefined || isValidMenu(menu));

export const isValidMenu = (menu: ShopMenu) =>
  !!menu.name.trim() &&
  menu.name.trim().length <= 255 &&
  menu.price !== undefined &&
  Number.isSafeInteger(menu.price) &&
  menu.price >= 0 &&
  menu.price <= 2147483647;
