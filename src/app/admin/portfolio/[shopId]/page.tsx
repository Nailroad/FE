import { Suspense } from "react";

import { PortfolioShopScreen } from "@/components/admin/PortfolioScreens";

export default function Page() {
  return (
    <Suspense>
      <PortfolioShopScreen />
    </Suspense>
  );
}
