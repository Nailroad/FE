/*
 * 사장님 페이지 - 기본 정보 등록 (1/4) · 샵 상세 기본 정보 탭
 * 위치정보 섹션 - 가입 주소 지도 미리보기 + 주소 복사 + 가까운 지하철역
 */
"use client";

import SubwayStation, { type NearbyStation } from "@/components/common/SubwayStation";
import CopyIcon from "@/components/icons/CopyIcon";
import PinIcon from "@/components/icons/PinIcon";
import SubwayIcon from "@/components/icons/SubwayIcon";
import type { ShopBasicInfo } from "@/components/owner/shopInfo";
import KakaoMap from "@/components/quote/map/KakaoMap";
import { MOCK_NEARBY_STATIONS } from "@/mocks/owner";

type LocationInfoProps = {
  location: ShopBasicInfo["location"];
  /** 가까운 지하철역. TODO: API 나오면 필수로 */
  stations?: NearbyStation[];
};

/**
 * 위치정보: 지도 미리보기(보기 전용, 수정 버튼 없음) + 주소 복사 + 가까운 지하철역
 */
export default function LocationInfo({
  location,
  stations = MOCK_NEARBY_STATIONS,
}: LocationInfoProps) {
  // TODO: 복사 완료 / 실패 안내 (토스트 규격)
  const copyAddress = () => navigator.clipboard?.writeText(location.address).catch(() => {});

  return (
    <div className="gap-medium2 flex flex-col">
      <div className="rounded-medium2 relative h-[152px] w-full overflow-hidden">
        <KakaoMap center={location} level={4} interactive={false} className="size-full" />
      </div>

      <div className="gap-medium flex flex-col">
        <div className="flex items-center justify-between">
          <p className="gap-medium flex min-w-0 items-center text-gray-900">
            <PinIcon className="shrink-0" />
            <span className="typo-caption1-medium truncate">{location.address}</span>
          </p>
          <button
            type="button"
            onClick={copyAddress}
            className="gap-small typo-caption1-medium flex shrink-0 cursor-pointer items-center text-gray-600"
          >
            <CopyIcon />
            복사
          </button>
        </div>

        <div className="gap-medium flex items-start text-gray-900">
          <SubwayIcon className="shrink-0" />
          <ul className="gap-small flex flex-col">
            {stations.map((station) => (
              <li key={station.name}>
                <SubwayStation {...station} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
