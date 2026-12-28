"use client";

import { CustomOverlayMap } from "react-kakao-maps-sdk";

import MapPinIcon from "@/components/icons/MapPinIcon";

import type { LatLng } from "./KakaoMap";

/** 지도에서 고른 위치 핀 (지도를 누르거나 위치를 검색한 곳, 핀 끝 = 위치) */
export default function LocationPin({ position }: { position: LatLng }) {
  return (
    <CustomOverlayMap position={position} yAnchor={0.94} zIndex={6}>
      <span aria-label="선택한 위치" className="pointer-events-none block text-[#ed5564]">
        <MapPinIcon />
      </span>
    </CustomOverlayMap>
  );
}
