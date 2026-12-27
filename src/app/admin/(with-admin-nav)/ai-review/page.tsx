import { Suspense } from "react";

import { AiReviewListScreen } from "@/components/admin/AiReviewScreens";

export default function Page() {
  return (
    <Suspense>
      <AiReviewListScreen />
    </Suspense>
  );
}
