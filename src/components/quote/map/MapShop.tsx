"use client";

import { useId } from "react";
import { CustomOverlayMap } from "react-kakao-maps-sdk";

import StarFillIcon from "@/components/icons/StarFillIcon";
import type { LatLng } from "@/components/quote/map/KakaoMap";

const BUBBLE_PATH =
  "M44 0C52.2843 0 59 6.71573 59 15C59 23.2843 52.2843 30 44 30H35.8145C35.8117 30.0031 35.8094 30.0067 35.8066 30.0098L31.7275 34.5303C30.5361 35.851 28.4639 35.851 27.2725 34.5303L23.1934 30.0098C23.1906 30.0067 23.1883 30.0031 23.1855 30H15C6.71573 30 0 23.2843 0 15C0 6.71573 6.71573 0 15 0H44Z";

type MapShopProps = {
  position: LatLng;
  rating?: number | null;
  distanceKm?: number;
  name: string;
  /** 넘기면 눌러서 선택 가능 (샵 지도) */
  onClick?: () => void;
  /** 손가락이 닿는 순간 (모바일은 지도 클릭이 onClick보다 먼저 와서 미리 표시용) */
  onPressStart?: () => void;
  selected?: boolean;
};

/** 지도 위 샵 표시 (말풍선 꼬리 끝 = 샵 위치) */
export default function MapShop({
  position,
  rating,
  distanceKm,
  name,
  onClick,
  onPressStart,
  selected = false,
}: MapShopProps) {
  const maskId = useId();

  return (
    <CustomOverlayMap position={position} yAnchor={1}>
      <div
        className={`relative h-9 w-[59px] ${onClick ? "cursor-pointer" : ""}`}
        onClick={onClick}
        onPointerDown={onPressStart}
        role={onClick ? "button" : undefined}
        tabIndex={onClick ? 0 : undefined}
        aria-pressed={onClick ? selected : undefined}
        onKeyDown={
          onClick
            ? (event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onClick();
                }
              }
            : undefined
        }
        aria-label={onClick ? `${name} 선택` : undefined}
      >
        <svg width="59" height="36" viewBox="0 0 59 36" fill="none" aria-hidden="true">
          <path d={BUBBLE_PATH} fill={selected ? "#ED5564" : "white"} />
          <mask id={maskId} fill="white">
            <path d={BUBBLE_PATH} />
          </mask>
          {/* 안쪽 테두리 1px */}
          <path
            d={BUBBLE_PATH}
            stroke={selected ? "#ED5564" : "#D9D6D8"}
            strokeWidth="2"
            mask={`url(#${maskId})`}
          />
        </svg>
        <span
          className={`typo-body2-semibold absolute inset-x-0 top-0 flex h-[30px] items-center justify-center ${selected ? "text-white" : "text-gray-900"}`}
        >
          {rating !== undefined ? (
            <>
              <StarFillIcon className={selected ? "text-white" : "text-[#ed5564]"} />
              {rating == null ? "-" : rating.toFixed(1)}
            </>
          ) : distanceKm !== undefined ? (
            `${distanceKm.toFixed(2)}km`
          ) : null}
        </span>
        {/* TODO: 샵 이름 규격 */}
        <span className="typo-caption2-medium absolute top-full left-1/2 mt-0.5 -translate-x-1/2 whitespace-nowrap text-gray-900">
          {name}
        </span>
      </div>
    </CustomOverlayMap>
  );
}
