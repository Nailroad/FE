import { Suspense } from "react";

import { ContentListScreen } from "@/components/admin/ContentScreens";

export default function Page() {
  return (
    <Suspense>
      <ContentListScreen />
    </Suspense>
  );
}
