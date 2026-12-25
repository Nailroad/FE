import { notFound } from "next/navigation";
import { Suspense } from "react";

import OwnerReservationDetailScreen from "@/components/owner/matching/OwnerReservationDetailScreen";
import { mockOwnerReservations } from "@/mocks/owner/matching";

export function generateStaticParams() {
  return mockOwnerReservations.map(({ id }) => ({ id }));
}

async function Content({ params }: Pick<PageProps<"/owner/matching/reservation/[id]">, "params">) {
  const { id } = await params;
  const reservation = mockOwnerReservations.find((item) => item.id === id);
  if (!reservation) notFound();

  return <OwnerReservationDetailScreen reservation={reservation} />;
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
