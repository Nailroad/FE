import { Suspense } from "react";

import PageLoading from "@/components/common/PageLoading";
import DesignerUpdateEditScreen from "@/components/owner/edit/DesignerUpdateEditScreen";

// 주소의 designerId를 읽는 화면이라 Suspense로 감싸야 함 (Cache Components)
export default function ShopEditDesignerUpdatePage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <DesignerUpdateEditScreen />
    </Suspense>
  );
}
