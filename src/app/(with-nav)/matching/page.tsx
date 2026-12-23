import { Suspense } from "react";

import MatchingScreen from "@/components/matching/MatchingScreen";
import { QUOTE_FILTERS } from "@/mocks/matching";

async function Content({ searchParams }: Pick<PageProps<"/matching">, "searchParams">) {
  const { tab, filter, reservation } = await searchParams;
  return (
    <MatchingScreen
      tab={tab === "reservation" ? "reservation" : "quote"}
      filter={QUOTE_FILTERS.find(({ value }) => value === filter)?.value ?? "requested"}
      reservation={
        reservation === "approved" || reservation === "confirmed" || reservation === "empty"
          ? reservation
          : "waiting"
      }
    />
  );
}

export default function MatchingPage({ searchParams }: PageProps<"/matching">) {
  return (
    <Suspense>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}
