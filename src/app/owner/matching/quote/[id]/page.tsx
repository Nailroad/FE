import { notFound } from "next/navigation";
import { Suspense } from "react";

import PageLoading from "@/components/common/PageLoading";
import { matchingId } from "@/components/matching/estimatePresentation";
import QuoteResponseScreen from "@/components/owner/matching/QuoteResponseScreen";

async function Content({ params }: Pick<PageProps<"/owner/matching/quote/[id]">, "params">) {
  const { id } = await params;
  const quoteId = matchingId(id);
  if (!quoteId) notFound();

  return <QuoteResponseScreen quoteId={quoteId} />;
}

export default function OwnerQuotePage({ params }: PageProps<"/owner/matching/quote/[id]">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <Content params={params} />
    </Suspense>
  );
}
