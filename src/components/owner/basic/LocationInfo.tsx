/*
 * 사장님 페이지 - 기본 정보 등록 (1/4)
 * 위치정보 섹션 - 가입 주소 지도 미리보기 + 주소 복사 + 가까운 지하철역
 */
"use client";

import CopyIcon from "@/components/icons/CopyIcon";
import PinIcon from "@/components/icons/PinIcon";
import SubwayIcon from "@/components/icons/SubwayIcon";
import type { ShopBasicInfo } from "@/components/owner/shopInfo";
import KakaoMap from "@/components/quote/map/KakaoMap";
import { MOCK_NEARBY_STATIONS } from "@/mocks/owner";

// 2호선만 피그마 색, 나머지는 서울 지하철 노선 색으로 임의 지정
// Tailwind가 클래스를 찾을 수 있게 전체 클래스명으로 적음
const LINE_COLOR: Record<string, string> = {
  "1": "bg-[#0052a4]",
  "2": "bg-[#4d9b3a]",
  "3": "bg-[#ef7c1c]",
  "4": "bg-[#00a5de]",
  "5": "bg-[#996cac]",
  "6": "bg-[#cd7c2f]",
  "7": "bg-[#747f00]",
  "8": "bg-[#e6186c]",
  "9": "bg-[#bdb092]",
};

type LocationInfoProps = {
  location: ShopBasicInfo["location"];
};

/**
 * 위치정보: 지도 미리보기(보기 전용, 수정 버튼 없음) + 주소 복사 + 가까운 지하철역
 */
export default function LocationInfo({ location }: LocationInfoProps) {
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
            {MOCK_NEARBY_STATIONS.map(({ line, name, distance }) => (
              <li key={name} className="gap-medium flex items-center">
                <span
                  className={`typo-caption2-medium flex size-4 items-center justify-center rounded-full text-white ${LINE_COLOR[line] ?? "bg-gray-500"}`}
                >
                  {line}
                </span>
                <span className="typo-caption1-medium">
                  {name}에서 {distance}m
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
