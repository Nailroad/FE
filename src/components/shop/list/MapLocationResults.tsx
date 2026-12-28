/*
 * 샵 탭 지도 검색창 아래 위치 결과 (엔터 후)
 * - 지역 주소 · 지하철역만 (일반 장소까지 찾으면 샵 이름 검색에 상관없는 가게들이 섞임)
 * - 위치를 누르면 지도 핀 + 이동, 맨 아래 줄은 샵 이름 검색 화면으로
 */
import SearchIcon from "@/components/icons/SearchIcon";
import type { LocationResult } from "@/components/quote/map/getAddress";

const SHOW_COUNT = 3;

// 주소 결과 먼저, 그다음 지하철역 (카카오 카테고리 SW8)
export function searchAreas(query: string): Promise<LocationResult[]> {
  const addresses = new Promise<LocationResult[]>((resolve) => {
    new kakao.maps.services.Geocoder().addressSearch(query, (results, status) => {
      resolve(
        status === kakao.maps.services.Status.OK
          ? results.map((result) => ({
              name: result.address_name,
              address: result.road_address?.address_name ?? result.address_name,
              position: new kakao.maps.LatLng(Number(result.y), Number(result.x)),
            }))
          : [],
      );
    });
  });
  const stations = new Promise<LocationResult[]>((resolve) => {
    new kakao.maps.services.Places().keywordSearch(
      query,
      (places, status) => {
        resolve(
          status === kakao.maps.services.Status.OK
            ? places.map((place) => ({
                name: place.place_name,
                address: place.road_address_name || place.address_name,
                position: new kakao.maps.LatLng(Number(place.y), Number(place.x)),
              }))
            : [],
        );
      },
      { category_group_code: "SW8" },
    );
  });
  return Promise.all([addresses, stations]).then((lists) => lists.flat().slice(0, SHOW_COUNT));
}

type MapLocationResultsProps = {
  keyword: string;
  locations: LocationResult[];
  onSelect: (location: LocationResult) => void;
  onSearchShops: () => void;
};

export default function MapLocationResults({
  keyword,
  locations,
  onSelect,
  onSearchShops,
}: MapLocationResultsProps) {
  return (
    <div className="rounded-medium mt-2 divide-y divide-gray-200 bg-white shadow">
      <ul aria-label="위치 검색 결과" className="divide-y divide-gray-200">
        {locations.map((location, index) => (
          <li key={index}>
            <button
              type="button"
              onClick={() => onSelect(location)}
              className="flex w-full cursor-pointer flex-col gap-1 px-3 py-2 text-left"
            >
              <span className="typo-body2-semibold">{location.name}</span>
              <span className="typo-caption1-medium text-gray-600">{location.address}</span>
            </button>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={onSearchShops}
        className="typo-body2-medium flex w-full cursor-pointer items-center gap-2 px-3 py-3 text-left text-gray-700"
      >
        <SearchIcon size={16} />
        &apos;{keyword}&apos; 샵 이름으로 검색
      </button>
    </div>
  );
}
