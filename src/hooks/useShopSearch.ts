import { useMemo } from "react";

import { MOCK_QUOTE_SHOPS } from "@/mocks/quote";

/** 샵 이름 / 주소로 검색. 빈 검색어면 빈 목록. TODO: 백엔드 API 나오면 useQuery로 교체 */
export function useShopSearch(query: string) {
  return useMemo(() => {
    const q = query.trim();
    if (!q) return [];
    return MOCK_QUOTE_SHOPS.filter((shop) => shop.name.includes(q) || shop.address.includes(q));
  }, [query]);
}
