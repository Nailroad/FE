import { Suspense } from "react";

import { PaymentsScreen } from "@/components/admin/PaymentScreens";

export default function Page() {
  return (
    <Suspense>
      <PaymentsScreen />
    </Suspense>
  );
}
