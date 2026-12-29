import { notFound } from "next/navigation";
import { Suspense } from "react";

import PageLoading from "@/components/common/PageLoading";
import { matchingId } from "@/components/matching/estimatePresentation";
import ReviewScreen from "@/components/my/ReviewScreen";

async function Content({ params }: Pick<PageProps<"/my/history/[treatmentId]/review">, "params">) {
  const { treatmentId } = await params;
  const reservationId = matchingId(treatmentId);
  if (!reservationId) notFound();
  return <ReviewScreen reservationId={reservationId} />;
}

export default function ReviewPage({ params }: PageProps<"/my/history/[treatmentId]/review">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <Content params={params} />
    </Suspense>
  );
}
