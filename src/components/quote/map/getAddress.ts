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

export function getCoordinates(address: string): Promise<kakao.maps.LatLng | undefined> {
  return new Promise((resolve) => {
    const geocoder = new kakao.maps.services.Geocoder();
    geocoder.addressSearch(address, (results, status) => {
      const result = results[0];
      if (status !== kakao.maps.services.Status.OK || !result) {
        resolve(undefined);
        return;
      }

      resolve(new kakao.maps.LatLng(Number(result.y), Number(result.x)));
    });
  });
}
