/** 샵 상세 디자인 목데이터. TODO: 샵 디자인 조회 API 연동 후 교체 */

import { MOCK_DESIGNS } from "@/mocks/designs";
import type { ShopDetail } from "@/types/shop";

export const MOCK_SHOP_EXTRAS: Pick<ShopDetail, "designs"> = {
  designs: MOCK_DESIGNS.slice(0, 8),
};
