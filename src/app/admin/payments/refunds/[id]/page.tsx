import { Suspense } from "react";

import { RefundDetailScreen } from "@/components/admin/PaymentScreens";

export default function Page() {
  return (
    <Suspense>
      <RefundDetailScreen />
    </Suspense>
  );
}
