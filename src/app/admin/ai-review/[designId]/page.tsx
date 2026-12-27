import { Suspense } from "react";

import { AiReviewDetailScreen } from "@/components/admin/AiReviewScreens";

export default function Page() {
  return (
    <Suspense>
      <AiReviewDetailScreen />
    </Suspense>
  );
}
