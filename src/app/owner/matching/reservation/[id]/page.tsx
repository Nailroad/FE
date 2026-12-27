import { notFound } from "next/navigation";
import { Suspense } from "react";

import { matchingId } from "@/components/matching/estimatePresentation";
import OwnerReservationDetailScreen from "@/components/owner/matching/OwnerReservationDetailScreen";

async function Content({ params }: Pick<PageProps<"/owner/matching/reservation/[id]">, "params">) {
  const { id } = await params;
  const reservationId = matchingId(id);
  if (!reservationId) notFound();

  return <OwnerReservationDetailScreen reservationId={reservationId} />;
}

export default function OwnerReservationPage({
  params,
}: PageProps<"/owner/matching/reservation/[id]">) {
  return (
    <Suspense>
      <Content params={params} />
    </Suspense>
  );
}
