import { Suspense } from "react";

import { PortfolioImageScreen } from "@/components/admin/PortfolioScreens";

export default function Page() {
  return (
    <Suspense>
      <PortfolioImageScreen />
    </Suspense>
  );
}
