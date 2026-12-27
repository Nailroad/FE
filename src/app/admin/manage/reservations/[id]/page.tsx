import { Suspense } from "react";

import { ReservationDetailScreen } from "@/components/admin/ManagementScreens";

export default function Page() {
  return (
    <Suspense>
      <ReservationDetailScreen />
    </Suspense>
  );
}
