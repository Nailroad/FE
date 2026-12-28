/**
 * 좌표 → 주소 (카카오 지도 services 라이브러리)
 * - 도로명 주소가 있으면 도로명, 없으면 지번
 * - 카카오 정책상 결과는 화면에 보여주기만 하고 저장하지 않음
 * - 지도 스크립트가 다 불러와진 뒤(지도 이벤트 안)에서만 호출
 */
export function getAddress(lat: number, lng: number): Promise<string | undefined> {
  return new Promise((resolve) => {
    const geocoder = new kakao.maps.services.Geocoder();
    geocoder.coord2Address(lng, lat, (result, status) => {
      if (status !== kakao.maps.services.Status.OK || !result[0]) return resolve(undefined);
      resolve(result[0].road_address?.address_name ?? result[0].address.address_name);
    });
  });
}

export type LocationResult = { name: string; address: string; position: kakao.maps.LatLng };

export function searchLocations(address: string): Promise<LocationResult[]> {
  return new Promise((resolve) => {
    const geocoder = new kakao.maps.services.Geocoder();
    geocoder.addressSearch(address, (results, status) => {
      if (status === kakao.maps.services.Status.OK && results.length) {
        resolve(
          results.map((result) => ({
            name: result.address_name,
            address: result.road_address?.address_name ?? result.address_name,
            position: new kakao.maps.LatLng(Number(result.y), Number(result.x)),
          })),
        );
        return;
      }
      new kakao.maps.services.Places().keywordSearch(address, (places, placeStatus) => {
        resolve(
          placeStatus === kakao.maps.services.Status.OK
            ? places.map((place) => ({
                name: place.place_name,
                address: place.road_address_name || place.address_name,
                position: new kakao.maps.LatLng(Number(place.y), Number(place.x)),
              }))
            : [],
        );
      });
    });
  });
}

export function getCoordinates(address: string): Promise<kakao.maps.LatLng | undefined> {
  return new Promise((resolve) => {
    new kakao.maps.services.Geocoder().addressSearch(address, (results, status) => {
      const result = results[0];
      resolve(
        status === kakao.maps.services.Status.OK && result
          ? new kakao.maps.LatLng(Number(result.y), Number(result.x))
          : undefined,
      );
    });
  });
}
