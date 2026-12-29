import { Suspense } from "react";

import PageLoading from "@/components/common/PageLoading";
import ShopDetailScreen from "@/components/shop/detail/ShopDetailScreen";

// 주소의 shopId를 읽는 화면이라 Suspense로 감싸야 함 (Cache Components)
export default function ShopDetailPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <ShopDetailScreen />
    </Suspense>
  );
}
