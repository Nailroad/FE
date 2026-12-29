import { notFound } from "next/navigation";
import { Suspense } from "react";

import PageLoading from "@/components/common/PageLoading";
import { matchingId } from "@/components/matching/estimatePresentation";
import ReservationDetails from "@/components/matching/ReservationDetails";

async function Content({ params }: Pick<PageProps<"/my/history/[treatmentId]">, "params">) {
  const { treatmentId } = await params;
  const reservationId = matchingId(treatmentId);
  if (!reservationId) notFound();

  return <ReservationDetails reservationId={reservationId} history backHref="/my/history" />;
}

export default function TreatmentDetailPage({ params }: PageProps<"/my/history/[treatmentId]">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <Content params={params} />
    </Suspense>
  );
}
