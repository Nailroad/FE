import { Suspense } from "react";

import { ContentDetailScreen } from "@/components/admin/ContentScreens";

export default function Page() {
  return (
    <Suspense>
      <ContentDetailScreen />
    </Suspense>
  );
}
