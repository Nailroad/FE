import { Suspense } from "react";

import PageLoading from "@/components/common/PageLoading";
import DesignerEditStepScreen from "@/components/owner/register/DesignerEditStepScreen";

// 주소의 designerId를 읽는 화면이라 Suspense로 감싸야 함 (Cache Components)
export default function ShopRegisterDesignerEditPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <DesignerEditStepScreen />
    </Suspense>
  );
}
