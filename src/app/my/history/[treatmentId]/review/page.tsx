import { notFound } from "next/navigation";

import ReviewScreen from "@/components/my/ReviewScreen";
import { mockTreatments } from "@/mocks/my/treatments";

export function generateStaticParams() {
  return mockTreatments.map(({ id }) => ({ treatmentId: id }));
}

export default async function ReviewPage({ params }: { params: Promise<{ treatmentId: string }> }) {
  const { treatmentId } = await params;
  const treatment = mockTreatments.find(({ id }) => id === treatmentId);

  if (!treatment) notFound();

  return <ReviewScreen treatment={treatment} />;
}
