import { Suspense } from "react";

import { ManagementScreen } from "@/components/admin/ManagementScreens";

export default function Page() {
  return (
    <Suspense>
      <ManagementScreen />
    </Suspense>
  );
}
