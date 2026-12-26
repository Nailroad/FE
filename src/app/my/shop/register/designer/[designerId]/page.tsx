import { Suspense } from "react";

import DesignerEditStepScreen from "@/components/owner/register/DesignerEditStepScreen";

// 내 샵 정보를 불러온 뒤에 그려지는 화면 (Next 즉시 이동 검사 제외)
export const instant = false;

// 주소의 designerId를 읽는 화면이라 Suspense로 감싸야 함 (Cache Components)
export default function ShopRegisterDesignerEditPage() {
  return (
    <Suspense>
      <DesignerEditStepScreen />
    </Suspense>
  );
}
