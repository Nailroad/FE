import { notFound } from "next/navigation";
import { Suspense } from "react";

import PageLoading from "@/components/common/PageLoading";
import { matchingId } from "@/components/matching/estimatePresentation";
import { OfferDetails, QuoteDetails } from "@/components/matching/MatchingDetails";
import ReservationDetails from "@/components/matching/ReservationDetails";

async function Content({ params }: Pick<PageProps<"/matching/[kind]/[id]">, "params">) {
  const { kind, id } = await params;

  if (kind === "offer") {
    const [estimate, response, extra] = id.split("-");
    const estimateId = matchingId(estimate);
    const responseId = response && matchingId(response);
    if (!estimateId || !responseId || extra !== undefined) notFound();
    return <OfferDetails estimateId={estimateId} responseId={responseId} />;
  }

  const numericId = matchingId(id);
  if (!numericId) notFound();
  if (kind === "quote") return <QuoteDetails estimateId={numericId} />;
  if (kind === "reservation" || kind === "history") {
    return <ReservationDetails reservationId={numericId} history={kind === "history"} />;
  }
  notFound();
}

export default function MatchingDetailsPage({ params }: PageProps<"/matching/[kind]/[id]">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <Content params={params} />
    </Suspense>
  );
}
