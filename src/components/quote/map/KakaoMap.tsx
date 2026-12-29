"use client";

import type { ReactNode } from "react";
import { CustomOverlayMap, Map, useKakaoLoader } from "react-kakao-maps-sdk";

import LoadingIndicator from "@/components/common/LoadingIndicator";
import MapPinIcon from "@/components/icons/MapPinIcon";

import { DEFAULT_MAP_CENTER } from "./defaultCenter";

/** 위도(lat) / 경도(lng) 좌표 */
export type LatLng = { lat: number; lng: number };

type KakaoMapProps = {
  /** 지도 가운데 좌표 */
  center?: LatLng;
  currentLocation?: LatLng;
  /** 확대 정도. 숫자가 작을수록 가까이 (1 = 가장 확대, 14 = 가장 넓게) */
  level?: number;
  /** 지도 영역 크기 / 모양 (높이는 꼭 지정해야 지도가 보임) */
  className?: string;
  /** 지도 위에 올릴 것들 (핀, 원 등) */
  children?: ReactNode;
  /** false면 드래그 / 확대 막기 (보기 전용 미리보기) */
  interactive?: boolean;
  /** 지도가 만들어졌을 때 (지도 객체로 직접 이동시키기 등). useCallback으로 넘기기 */
  onCreate?: (map: kakao.maps.Map) => void;
  /** 드래그 / 확대가 끝나고 지도가 멈췄을 때 */
  onIdle?: (map: kakao.maps.Map) => void;
  onDragStart?: (map: kakao.maps.Map) => void;
  onCenterChanged?: (map: kakao.maps.Map) => void;
  onZoomChanged?: (map: kakao.maps.Map) => void;
  /** 지도 빈 곳을 눌렀을 때 (mouseEvent.latLng = 누른 위치) */
  onClick?: (map: kakao.maps.Map, mouseEvent: kakao.maps.event.MouseEvent) => void;
};

/**
 * 카카오 지도 공통 컴포넌트 (샵 / 견적 요청 페이지에서 사용)
 * 1. useKakaoLoader: .env.local의 키로 카카오 지도 스크립트를 불러옴 (이 컴포넌트가 뜰 때만, 한 번만)
 * 2. 불러오는 동안은 회색 자리, 실패하면 안내 문구
 * 3. 다 불러오면 <Map>으로 지도를 그림
 */
export default function KakaoMap({
  center = DEFAULT_MAP_CENTER,
  currentLocation,
  level = 4,
  className = "h-[320px] w-full",
  children,
  interactive = true,
  onCreate,
  onIdle,
  onDragStart,
  onCenterChanged,
  onZoomChanged,
  onClick,
}: KakaoMapProps) {
  const [loading, error] = useKakaoLoader({
    appkey: process.env.NEXT_PUBLIC_KAKAO_MAP_KEY ?? "",
    // clusterer: 핀이 많을 때 숫자로 묶어주는 기능 (나중에 사용)
    // services: 좌표 → 주소 변환 (화면에 보여주기만, 저장 X)
    libraries: ["clusterer", "services"],
  });

  if (error) {
    return (
      <div
        className={`typo-body2-medium flex items-center justify-center bg-gray-100 text-gray-500 ${className}`}
      >
        지도를 불러오지 못했어요
      </div>
    );
  }

  if (loading) {
    return (
      <LoadingIndicator message="지도를 불러오고 있어요." className={`bg-gray-100 ${className}`} />
    );
  }

  return (
    <Map
      center={center}
      level={level}
      className={`${className} ${interactive ? "pwa-interactive-map" : ""}`}
      draggable={interactive}
      zoomable={interactive}
      onCreate={onCreate}
      onIdle={onIdle}
      onDragStart={onDragStart}
      onCenterChanged={onCenterChanged}
      onZoomChanged={onZoomChanged}
      onClick={onClick}
    >
      {currentLocation && (
        <CustomOverlayMap position={currentLocation} yAnchor={0.94} zIndex={5}>
          {/* 누른 위치 핀(빨강)과 구분되게 연한 파랑 */}
          <span aria-label="내 위치" className="pointer-events-none block text-blue-400">
            <MapPinIcon />
          </span>
        </CustomOverlayMap>
      )}
      {children}
    </Map>
  );
}
