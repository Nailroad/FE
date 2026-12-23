import { notFound } from "next/navigation";

import { PastTreatmentDetails } from "@/components/matching/MatchingDetails";
import { mockPastTreatments } from "@/mocks/matching";

export function generateStaticParams() {
  return mockPastTreatments.map(({ id }) => ({ treatmentId: id }));
}

export default async function TreatmentDetailPage({
  params,
}: PageProps<"/my/history/[treatmentId]">) {
  const { treatmentId } = await params;
  const treatment = mockPastTreatments.find(({ id }) => id === treatmentId);

  if (!treatment) notFound();

  return <PastTreatmentDetails treatment={treatment} backHref="/my/history" />;
}
