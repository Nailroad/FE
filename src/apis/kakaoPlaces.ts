import type { LatLng } from "@/components/quote/map/KakaoMap";
import type { NearbyStation } from "@/types/shop";

const SEARCH_RADIUS_METERS = 2000;
const STATION_LIMIT = 2;

function toStation(place: kakao.maps.services.PlacesSearchResultItem): NearbyStation | null {
  const distance = Number(place.distance);
  if (
    !place.distance?.trim() ||
    !Number.isFinite(distance) ||
    distance < 0 ||
    !place.place_name?.trim()
  )
    return null;
  if (/출입구|출구/.test(place.place_name) || /출입구|출구/.test(place.category_name)) return null;

  const line =
    place.place_name.match(/(?:^|[^0-9])([1-9])호선(?:$|\s)/)?.[1] ??
    (place.category_name ?? "").match(/(?:^|[^0-9])([1-9])호선(?:$|\s|>)/)?.[1];
  const name = line
    ? place.place_name.replace(/\s*[1-9]호선$/, "").trim()
    : place.place_name.trim();

  return { id: place.id, name, line, distance };
}

/** 샵 좌표를 기준으로 가장 가까운 지하철역을 거리순으로 조회 */
export function searchNearbyStations(center: LatLng): Promise<NearbyStation[]> {
  return new Promise((resolve, reject) => {
    const places = new kakao.maps.services.Places();
    const stations = new Map<string, NearbyStation>();
    places.categorySearch(
      "SW8",
      (results, status, pagination) => {
        if (status === kakao.maps.services.Status.ZERO_RESULT) {
          resolve(
            [...stations.values()].sort((a, b) => a.distance - b.distance).slice(0, STATION_LIMIT),
          );
          return;
        }
        if (status !== kakao.maps.services.Status.OK) {
          reject(new Error("주변 지하철역을 불러오지 못했어요."));
          return;
        }
        for (const place of results) {
          const station = toStation(place);
          if (station) stations.set(station.id, station);
        }
        if (stations.size < STATION_LIMIT && pagination?.hasNextPage) {
          pagination.nextPage();
          return;
        }
        resolve(
          [...stations.values()].sort((a, b) => a.distance - b.distance).slice(0, STATION_LIMIT),
        );
      },
      {
        location: new kakao.maps.LatLng(center.lat, center.lng),
        radius: SEARCH_RADIUS_METERS,
        size: 15,
        sort: kakao.maps.services.SortBy.DISTANCE,
      },
    );
  });
}
