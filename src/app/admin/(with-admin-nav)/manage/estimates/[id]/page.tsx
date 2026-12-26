import { Suspense } from "react";

import { EstimateDetailScreen } from "@/components/admin/ManagementScreens";

export default function Page() {
  return (
    <Suspense>
      <EstimateDetailScreen />
    </Suspense>
  );
}
