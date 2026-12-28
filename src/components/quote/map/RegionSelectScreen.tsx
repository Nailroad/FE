"use client";

import { useRouter } from "next/navigation";
import { useCallback, useRef, useState } from "react";

import Button from "@/components/common/Button";
import BottomActionBar from "@/components/quote/BottomActionBar";
import {
  getAddress,
  type LocationResult,
  searchLocations,
} from "@/components/quote/map/getAddress";
import KakaoMap, { type LatLng } from "@/components/quote/map/KakaoMap";
import MyLocationButton from "@/components/quote/map/MyLocationButton";
import OptionButtons from "@/components/quote/OptionButtons";
import { type QuoteRadiusKm, useQuote } from "@/components/quote/QuoteProvider";
import QuoteTitle from "@/components/quote/QuoteTitle";
import QuoteTopBar from "@/components/quote/QuoteTopBar";
import SearchField from "@/components/quote/SearchField";

import { DEFAULT_MAP_CENTER } from "./defaultCenter";
import LocationResults from "./LocationResults";

const RADIUS_OPTIONS = [
  { value: "0.5", label: "0.5km" },
  { value: "1", label: "1km" },
  { value: "1.5", label: "1.5km" },
] as const;

/**
 * 3A-1. 여러 샵: 지역 · 반경 선택 (피그마 7851)
 * - 지도 가운데 = 선택 위치. 지도를 움직이고 멈추면 가운데 좌표의 주소를 "선택 위치"에 표시
 * - 내 위치 버튼: 위치 권한 허용 시 내 위치로 이동 (거부하면 지도를 직접 움직여 선택)
 * - 주소 검색 결과로 지도를 이동할 수 있음
 * - 지도를 누르면 그 위치가 가운데로 이동 (= 선택 위치)
 * - 선택 위치 + 반경을 골라야 다음 버튼 활성 → QuoteProvider에 저장 후 전체 지도로
 */
export default function RegionSelectScreen() {
  const router = useRouter();
  const { draft, update } = useQuote();

  // 처음 위치: 전에 고른 위치가 있으면 거기, 없으면 기본 위치 (홍문관)
  const [initialCenter] = useState(() =>
    draft.region ? { lat: draft.region.lat, lng: draft.region.lng } : DEFAULT_MAP_CENTER,
  );
  const [region, setRegion] = useState(draft.region);
  const [keyword, setKeyword] = useState("");
  const [searchNotice, setSearchNotice] = useState("");
  const [results, setResults] = useState<LocationResult[]>([]);
  const [currentLocation, setCurrentLocation] = useState<LatLng>();
  const mapRef = useRef<kakao.maps.Map | null>(null);
  const requestId = useRef(0);
  const searchId = useRef(0);

  // 지도가 멈출 때마다 가운데 좌표 → 주소
  const handleIdle = useCallback(async (map: kakao.maps.Map) => {
    mapRef.current = map;
    const center = map.getCenter();
    const lat = center.getLat();
    const lng = center.getLng();
    const id = ++requestId.current; // 빠르게 여러 번 움직이면 마지막 결과만 반영
    const address = await getAddress(lat, lng);
    if (id === requestId.current) setRegion(address ? { address, lat, lng } : undefined);
  }, []);

  // 처음 뜰 때도 주소 표시
  const handleCreate = useCallback(
    (map: kakao.maps.Map) => {
      if (mapRef.current === map) return;
      handleIdle(map);
    },
    [handleIdle],
  );

  const moveToMyLocation = ({ latitude, longitude }: GeolocationCoordinates) => {
    setCurrentLocation({ lat: latitude, lng: longitude });
    mapRef.current?.panTo(new kakao.maps.LatLng(latitude, longitude));
  };

  async function searchAddress(value: string) {
    const map = mapRef.current;
    const address = value.trim();
    if (!map || !address) return;

    const id = ++searchId.current;
    const matches = await searchLocations(address);
    if (id !== searchId.current) return;
    setResults(matches);
    setSearchNotice(matches.length ? "" : "검색 결과가 없어요.");
  }

  const radiusKm = draft.radiusKm;
  const canNext = !!region && !!radiusKm;

  const handleNext = () => {
    update({ region, shopIds: undefined });
    router.push("/quote/type/multi/map");
  };

  return (
    <main className="bg-gray-0 flex flex-1 flex-col">
      <QuoteTopBar />

      <div className="flex flex-col gap-7">
        <QuoteTitle>{"견적 요청 지역을\n선택해주세요"}</QuoteTitle>

        <div className="gap-xlarge flex flex-col self-stretch">
          {/* 지도 + 검색창 + 내 위치 버튼 */}
          <div className="relative h-[280px] w-full">
            <KakaoMap
              currentLocation={currentLocation}
              center={initialCenter}
              className="h-full w-full"
              onCreate={handleCreate}
              onIdle={handleIdle}
              onCenterChanged={() => {
                requestId.current++;
                setRegion(undefined);
              }}
              onClick={(map, { latLng }) => map.panTo(latLng)}
            />
            <div className="px-medium absolute inset-x-0 top-4 z-10">
              <SearchField
                value={keyword}
                onChange={(value) => {
                  searchId.current++;
                  setKeyword(value);
                  setResults([]);
                  setSearchNotice("");
                }}
                onBack={() => router.back()}
                onSearch={(value) => void searchAddress(value)}
                placeholder="주소 또는 역 이름으로 검색"
              />
              {results.length > 0 && (
                <LocationResults
                  results={results}
                  onSelect={(result) => {
                    setResults([]);
                    setKeyword(result.name);
                    mapRef.current?.panTo(result.position);
                  }}
                />
              )}
              {searchNotice && (
                <p
                  role="status"
                  className="rounded-medium typo-caption1-medium mt-2 bg-white px-3 py-2"
                >
                  {searchNotice}
                </p>
              )}
            </div>
            <MyLocationButton
              onLocate={moveToMyLocation}
              className="absolute right-4 bottom-4 z-10"
            />
          </div>

          {/* 선택 위치: 지도 가운데 주소 (읽기 전용) */}
          <section className="px-medium gap-medium flex flex-col self-stretch">
            <h2 className="typo-body1-semibold text-black">선택 위치</h2>
            <p
              aria-live="polite"
              className={`rounded-medium px-medium typo-body2-medium flex h-12 items-center border border-gray-300 ${
                region ? "text-gray-900" : "text-gray-500"
              }`}
            >
              {region?.address ?? "지도를 움직여 위치를 선택해주세요"}
            </p>
          </section>

          {/* 선택 반경 */}
          <section className="px-medium gap-medium2 flex flex-col self-stretch">
            <h2 className="typo-body1-semibold text-black">선택 반경</h2>
            <OptionButtons
              options={RADIUS_OPTIONS}
              selected={radiusKm ? [String(radiusKm) as "0.5" | "1" | "1.5"] : []}
              onSelect={(value) => update({ radiusKm: Number(value) as QuoteRadiusKm })}
            />
          </section>
        </div>
      </div>

      <BottomActionBar>
        <Button disabled={!canNext} onClick={handleNext}>
          다음
        </Button>
      </BottomActionBar>
    </main>
  );
}
