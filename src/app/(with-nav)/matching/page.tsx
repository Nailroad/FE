import { Suspense } from "react";

import PageLoading from "@/components/common/PageLoading";
import { QUOTE_FILTERS } from "@/components/matching/estimatePresentation";
import MatchingScreen from "@/components/matching/MatchingScreen";

async function Content({ searchParams }: Pick<PageProps<"/matching">, "searchParams">) {
  const { tab, filter } = await searchParams;
  return (
    <MatchingScreen
      explicitCustomer={tab !== undefined || filter !== undefined}
      tab={tab === "reservation" ? "reservation" : "quote"}
      filter={QUOTE_FILTERS.find(({ value }) => value === filter) ?? QUOTE_FILTERS[0]}
    />
  );
}

export default function MatchingPage({ searchParams }: PageProps<"/matching">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}
