/*
 * 샵 상세 - 기본 정보 탭
 * 매장소개 + 이벤트 + 편의시설 + 위치정보 (없는 항목은 섹션째 숨김)
 */
"use client";

import type { ReactNode } from "react";

import TicketIcon from "@/components/icons/TicketIcon";
import { FACILITIES } from "@/components/owner/basic/FacilityPicker";
import LocationInfo from "@/components/owner/basic/LocationInfo";
import type { ShopDetail, ShopFacilityCode } from "@/types/shop";

const FACILITY_CODE_TO_VALUE: Record<ShopFacilityCode, (typeof FACILITIES)[number]["value"]> = {
  PARKING_AVAILABLE: "parking",
  WIFI: "wifi",
  CARD_PAYMENT: "card",
  RESTROOM: "restroom",
  PET_FRIENDLY: "pet",
  WHEELCHAIR_ACCESSIBLE: "wheelchair",
};

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="gap-medium flex flex-col">
      <h2 className="typo-body1-semibold text-gray-900">{title}</h2>
      {children}
    </section>
  );
}

export default function BasicInfoTab({ shop }: { shop: ShopDetail }) {
  const facilityValues = shop.facilities.map((code) => FACILITY_CODE_TO_VALUE[code]);
  const facilities = FACILITIES.filter(({ value }) => facilityValues.includes(value));

  return (
    <div className="gap-xlarge px-medium flex flex-col pt-6">
      {shop.introduction && (
        <Section title="매장소개">
          <p className="typo-body2-medium break-all whitespace-pre-line text-gray-900">
            {shop.introduction}
          </p>
        </Section>
      )}

      {shop.events.length > 0 && (
        <Section title="이벤트">
          <ul className="gap-medium flex flex-col">
            {shop.events.map((event) => (
              <li key={event.name} className="gap-medium flex items-start">
                <TicketIcon className="shrink-0 text-gray-900" />
                <div className="gap-small flex min-w-0 flex-col">
                  <p className="typo-body2-semibold flex min-h-6 items-center text-gray-900">
                    {event.name}{" "}
                    {event.discountType === "PERCENT"
                      ? `${event.discountValue}%`
                      : `${event.discountValue.toLocaleString()}원`}
                  </p>
                  {event.description && (
                    <p className="typo-caption1-semibold text-gray-600">{event.description}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {facilities.length > 0 && (
        <Section title="편의시설">
          <ul className="gap-x-medium2 gap-y-medium grid grid-cols-4">
            {facilities.map(({ value, label, Icon }) => (
              <li key={value} className="gap-medium flex flex-col items-center">
                <span className="rounded-medium flex aspect-square w-full items-center justify-center bg-gray-100">
                  <Icon className="text-gray-600" />
                </span>
                <span className="typo-body2-medium text-center text-gray-600">{label}</span>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section title="위치정보">
        <LocationInfo
          location={{
            address: [shop.shopAddress, shop.detailAddress].filter(Boolean).join(" "),
            geocodeAddress: shop.shopAddress,
            lat: shop.latitude,
            lng: shop.longitude,
          }}
        />
      </Section>
    </div>
  );
}
