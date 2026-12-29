import { Suspense } from "react";

import PageLoading from "@/components/common/PageLoading";
import OwnerMatchingAccess from "@/components/owner/matching/OwnerMatchingAccess";
import {
  OWNER_QUOTE_FILTERS,
  OWNER_RESERVATION_FILTERS,
} from "@/components/owner/matching/ownerMatchingDisplay";
import OwnerMatchingScreen from "@/components/owner/matching/OwnerMatchingScreen";

async function Content({ searchParams }: Pick<PageProps<"/owner/matching">, "searchParams">) {
  const { tab, filter, status } = await searchParams;
  return (
    <OwnerMatchingScreen
      tab={tab === "reservation" ? "reservation" : "quote"}
      filter={OWNER_QUOTE_FILTERS.find(({ value }) => value === filter)?.value ?? "all"}
      status={OWNER_RESERVATION_FILTERS.find(({ value }) => value === status)?.value ?? "all"}
    />
  );
}

export default function OwnerMatchingPage({ searchParams }: PageProps<"/owner/matching">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <OwnerMatchingAccess>
        <Content searchParams={searchParams} />
      </OwnerMatchingAccess>
    </Suspense>
  );
}
