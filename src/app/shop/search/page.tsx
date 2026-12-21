import { Suspense } from "react";

import ShopSearchScreen from "@/components/shop/list/ShopSearchScreen";

// 주소의 ?keyword를 읽는 화면이라 Suspense로 감싸야 함 (Cache Components)
export default function ShopSearchPage() {
  return (
    <Suspense>
      <ShopSearchScreen />
    </Suspense>
  );
}
