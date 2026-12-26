/*
 * 사장님 페이지 - 화면 입력값 ↔ 샵 / 디자이너 API 값 변환
 */

import type {
  DayHours,
  DayOfWeek,
  DesignerRequest,
  DesignerResponse,
  ShopDetailResponse,
  ShopEventDto,
  ShopFacilityCode,
  ShopUpdateRequest,
} from "@/types/shop";

import type {
  ShopBasicInfo,
  ShopDesigner,
  ShopEvent,
  ShopFacility,
  ShopHours,
  ShopMenu,
} from "./shopInfo";

const FACILITY_CODE: Record<ShopFacility, ShopFacilityCode> = {
  parking: "PARKING_AVAILABLE",
  wifi: "WIFI",
  card: "CARD_PAYMENT",
  restroom: "RESTROOM",
  pet: "PET_FRIENDLY",
  wheelchair: "WHEELCHAIR_ACCESSIBLE",
};

const FACILITY_FROM_CODE = Object.fromEntries(
  Object.entries(FACILITY_CODE).map(([facility, code]) => [code, facility]),
) as Record<ShopFacilityCode, ShopFacility>;

const toEventDto = ({ name, discountType, discount, description }: ShopEvent): ShopEventDto => ({
  name,
  discountType: discountType === "percent" ? "PERCENT" : "AMOUNT",
  discountValue: discount,
  description,
});

/** 영업시간: 화면은 "HH:mm", API는 "HH:mm:ss" */
const toBusinessHours = (hours: ShopHours) =>
  Object.fromEntries(
    Object.entries(hours).map(([day, { closed, open, close }]) => [
      day,
      closed ? { closed } : { closed, opensAt: open && `${open}:00`, closesAt: close && `${close}:00` },
    ]),
  ) as Partial<Record<DayOfWeek, DayHours>>;

const fromBusinessHours = (hours: Partial<Record<DayOfWeek, DayHours>>) =>
  Object.fromEntries(
    Object.entries(hours).map(([day, { closed, opensAt, closesAt }]) => [
      day,
      { closed, open: opensAt?.slice(0, 5), close: closesAt?.slice(0, 5) },
    ]),
  ) as ShopHours;

/** 1/4 기본 정보 → 샵 수정 요청 (imageKeys는 업로드 후 받은 키) */
export const toBasicUpdateRequest = (basic: ShopBasicInfo, imageKeys: string[]): ShopUpdateRequest => ({
  shopPhone: basic.storePhone,
  status: basic.isOpen ? "OPERATING" : "PAUSED",
  facilities: basic.facilities.map((facility) => FACILITY_CODE[facility]),
  imageKeys,
  introduction: basic.intro.trim(),
  events: basic.events.map(toEventDto),
  businessHours: toBusinessHours(basic.hours),
});

/** 2/4 가격 정보 → 샵 수정 요청 (다 쓴 줄만) */
export const toPriceUpdateRequest = (menus: ShopMenu[]): ShopUpdateRequest => ({
  prices: menus
    .filter((menu) => menu.name.trim() && menu.price)
    .map((menu) => ({ serviceName: menu.name.trim(), servicePrice: menu.price ?? 0 })),
});

/** 샵 상세 조회 → 1/4 기본 정보 (사장님 개인 번호는 조회 응답에 없음) */
export const fromShopDetail = (detail: ShopDetailResponse, ownerPhone = ""): ShopBasicInfo => ({
  // TODO: 기존 사진 저장용 imageKey (백엔드 확인 중) - 지금은 보기용 URL만 옴
  photos: detail.imageUrls.map((src) => ({ id: src, src })),
  isOpen: detail.status === "OPERATING",
  hours: fromBusinessHours(detail.businessHours ?? {}),
  ownerPhone,
  storePhone: detail.shopPhone,
  intro: detail.introduction ?? "",
  events: detail.events.map((event) => ({
    id: crypto.randomUUID(),
    name: event.name,
    discountType: event.discountType === "PERCENT" ? "percent" : "amount",
    discount: event.discountValue,
    description: event.description ?? "",
  })),
  facilities: detail.facilities.map((code) => FACILITY_FROM_CODE[code]),
  location: { address: detail.shopAddress, lat: detail.latitude, lng: detail.longitude },
});

/** 샵 상세 조회 → 2/4 가격 정보 */
export const fromShopPrices = (detail: ShopDetailResponse): ShopMenu[] =>
  detail.prices.map((price) => ({
    id: String(price.shopPriceId ?? crypto.randomUUID()),
    name: price.serviceName,
    price: price.servicePrice,
  }));

/** 디자이너 입력값 → 추가 / 수정 요청 (사진을 새로 올렸을 때만 profileImageKey) */
export const toDesignerRequest = (designer: ShopDesigner, profileImageKey?: string): DesignerRequest => ({
  name: designer.name,
  profileImageKey,
  description: designer.intro,
  specialties: designer.specialties,
});

/** 디자이너 응답 → 디자이너 입력값 */
export const fromDesignerResponse = (designer: DesignerResponse): ShopDesigner => ({
  id: String(designer.designerId),
  name: designer.name,
  photo: designer.profileImageUrl
    ? { id: designer.profileImageUrl, src: designer.profileImageUrl }
    : undefined,
  intro: designer.description ?? "",
  specialties: designer.specialties,
});
