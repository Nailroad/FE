/*
 * 샵 상세 - 위쪽 정보 (피그마 핸드오프 > 샵 상세)
 * 사진 가로 스크롤 + 샵 이름 · 별점 + 전화 + 가까운 역 + 오늘 영업시간(펼치면 요일별)
 */
"use client";

import Image from "next/image";
import { useState } from "react";

import defaultPhoto from "@/assets/images/default_photo.png";
import Chip from "@/components/common/Chip";
import SubwayStation from "@/components/common/SubwayStation";
import CallIcon from "@/components/icons/CallIcon";
import ClockIcon from "@/components/icons/ClockIcon";
import NavArrowDownIcon from "@/components/icons/NavArrowDownIcon";
import PinIcon from "@/components/icons/PinIcon";
import StarFillIcon from "@/components/icons/StarFillIcon";
import { useNearbyStations } from "@/hooks/useNearbyStations";
import type { ShopDetail } from "@/types/shop";

import { DAYS, formatHours, todayOfWeek } from "./shopHours";

type ShopDetailHeaderProps = {
  shop: ShopDetail;
};

export default function ShopDetailHeader({ shop }: ShopDetailHeaderProps) {
  const [hoursOpen, setHoursOpen] = useState(false);
  const today = todayOfWeek();
  const { stations } = useNearbyStations({
    address: shop.shopAddress,
    lat: shop.latitude,
    lng: shop.longitude,
  });
  const nearest = stations[0];

  return (
    <section className="gap-large flex flex-col">
      <ul className="gap-medium2 px-medium flex snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto">
        {(shop.imageUrls.length ? shop.imageUrls : [defaultPhoto.src]).map((src, index) => (
          <li
            key={src}
            className="rounded-medium2 relative h-[220px] w-[294px] shrink-0 snap-start scroll-ml-4 overflow-hidden bg-gray-300"
          >
            <Image
              src={src}
              alt={`${shop.shopName} 사진 ${index + 1}`}
              fill
              sizes="294px"
              className="object-cover"
              priority={index === 0}
              unoptimized
            />
          </li>
        ))}
      </ul>

      <div className="px-medium flex items-start justify-between">
        <div className="gap-medium2 flex min-w-0 flex-1 flex-col">
          <div className="gap-medium flex flex-col">
            <h1 className="typo-title2-bold truncate text-gray-900">{shop.shopName}</h1>
            <p className="flex items-center gap-0.5">
              <StarFillIcon size={16} className="text-[#ed5564]" />
              <span className="typo-body2-medium text-gray-900">{shop.averageRating}</span>
              <span className="typo-body2-medium text-gray-600">
                ({shop.reviewCount.toLocaleString()})
              </span>
            </p>
          </div>

          <div className="gap-small flex flex-col">
            {nearest && (
              <p className="gap-medium flex items-center text-gray-900">
                <PinIcon className="shrink-0" />
                <SubwayStation {...nearest} />
              </p>
            )}
            <div className="gap-medium flex items-start text-gray-900">
              {/* 위치 아이콘과 같은 크기 · 두께로 보이게 12px (자리는 16px 그대로) */}
              <span className="mt-px flex size-4 shrink-0 items-center justify-center">
                <ClockIcon size={12} />
              </span>
              <div className="gap-small flex flex-col">
                <button
                  type="button"
                  aria-expanded={hoursOpen}
                  onClick={() => setHoursOpen((open) => !open)}
                  className="gap-small typo-caption1-medium flex cursor-pointer items-center"
                >
                  {shop.status === "OPERATING" ? "영업중" : "휴무중"}
                  <span aria-hidden="true" className="size-0.5 rounded-full bg-gray-900" />
                  <span className="flex items-center gap-0.5">
                    오늘 {formatHours(shop.businessHours[today])}
                    <NavArrowDownIcon
                      size={16}
                      className={`transition-transform ${hoursOpen ? "rotate-180" : ""}`}
                    />
                  </span>
                </button>
                {/* TODO: 요일별 영업시간 펼친 모양 디자인 확인 */}
                {hoursOpen && (
                  <ul className="gap-small typo-caption1-medium flex flex-col text-gray-600">
                    {DAYS.map(({ value, label }) => (
                      <li
                        key={value}
                        className={`gap-medium flex ${value === today ? "text-gray-900" : ""}`}
                      >
                        <span>{label}</span>
                        <span>{formatHours(shop.businessHours[value])}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>

        <Chip
          disabled={shop.shopId < 0 || !shop.shopPhone}
          leftIcon={<CallIcon />}
          onClick={() => window.location.assign(`tel:${shop.shopPhone}`)}
          className="shrink-0 cursor-pointer"
        >
          전화
        </Chip>
      </div>
    </section>
  );
}
