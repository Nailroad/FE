/** 샵 상세에서 아직 API에 없는 값 목업. TODO: 가까운 역 / 샵 디자인 API 나오면 교체 */

import { MOCK_DESIGNS } from "@/mocks/designs";
import type { ShopDetail } from "@/types/shop";

export const MOCK_SHOP_EXTRAS: Pick<ShopDetail, "stations" | "designs"> = {
  stations: [
    { line: "2", name: "신촌역", distance: 400 },
    { line: "6", name: "상수역", distance: 650 },
  ],
  designs: MOCK_DESIGNS.slice(0, 8),
};
