import { notFound } from "next/navigation";
import { Suspense } from "react";

import PageLoading from "@/components/common/PageLoading";
import { matchingId } from "@/components/matching/estimatePresentation";
import OwnerReservationDetailScreen from "@/components/owner/matching/OwnerReservationDetailScreen";

async function Content({ params }: Pick<PageProps<"/owner/matching/reservation/[id]">, "params">) {
  const { id } = await params;
  // TODO(mock): 서버에 데이터가 생기면 삭제
  const previewId =
    /^-[1-9]\d*$/.test(id) &&
    Number.isSafeInteger(Number(id)) &&
    process.env.NEXT_PUBLIC_USE_MOCK_FALLBACK === "true"
      ? Number(id)
      : undefined;
  const reservationId = matchingId(id) ?? previewId;
  if (!reservationId) notFound();

  return <OwnerReservationDetailScreen reservationId={reservationId} />;
}

export default function OwnerReservationPage({
  params,
}: PageProps<"/owner/matching/reservation/[id]">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <Content params={params} />
    </Suspense>
  );
}
