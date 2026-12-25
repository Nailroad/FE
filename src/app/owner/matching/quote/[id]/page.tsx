import { notFound } from "next/navigation";
import { Suspense } from "react";

import QuoteResponseScreen from "@/components/owner/matching/QuoteResponseScreen";
import { mockOwnerQuotes } from "@/mocks/owner/matching";

export function generateStaticParams() {
  return mockOwnerQuotes.map(({ id }) => ({ id }));
}

async function Content({ params }: Pick<PageProps<"/owner/matching/quote/[id]">, "params">) {
  const { id } = await params;
  const quote = mockOwnerQuotes.find((item) => item.id === id);
  if (!quote) notFound();

  return <QuoteResponseScreen quote={quote} />;
}

export default function OwnerQuotePage({ params }: PageProps<"/owner/matching/quote/[id]">) {
  return (
    <Suspense>
      <Content params={params} />
    </Suspense>
  );
}
