import { notFound } from "next/navigation";

import {
  OfferDetails,
  PastTreatmentDetails,
  QuoteDetails,
  ReservationDetails,
} from "@/components/matching/MatchingDetails";
import { mockOffers, mockPastTreatments, mockQuotes, mockReservations } from "@/mocks/matching";

export function generateStaticParams() {
  return [
    ...mockQuotes.map(({ id }) => ({ kind: "quote", id })),
    ...mockOffers.map(({ id }) => ({ kind: "offer", id })),
    ...[...mockReservations, ...mockOffers].map(({ id }) => ({ kind: "reservation", id })),
    ...[...mockPastTreatments, ...mockReservations, ...mockOffers].map(({ id }) => ({
      kind: "history",
      id,
    })),
  ];
}

export default async function MatchingDetailsPage({ params }: PageProps<"/matching/[kind]/[id]">) {
  const { kind, id } = await params;

  if (kind === "quote") {
    const quote = mockQuotes.find((item) => item.id === id);
    if (quote) return <QuoteDetails quote={quote} />;
  }
  if (kind === "offer") {
    const offer = mockOffers.find((item) => item.id === id);
    if (offer) return <OfferDetails offer={offer} />;
  }
  if (
    kind === "reservation" &&
    [...mockReservations, ...mockOffers].some((item) => item.id === id)
  ) {
    return <ReservationDetails id={id} />;
  }
  if (kind === "history") {
    const treatment = mockPastTreatments.find((item) => item.id === id);
    if (treatment) return <PastTreatmentDetails treatment={treatment} />;
    if ([...mockReservations, ...mockOffers].some((item) => item.id === id)) {
      return <ReservationDetails id={id} history />;
    }
  }
  notFound();
}
