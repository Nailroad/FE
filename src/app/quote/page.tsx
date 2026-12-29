"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

import PageLoading from "@/components/common/PageLoading";
import QuoteDesignScreen from "@/components/quote/design/QuoteDesignScreen";

function QuoteDesignStep() {
  const params = useSearchParams();
  const id = (key: string) => {
    const value = Number(params.get(key));
    return Number.isSafeInteger(value) && value > 0 ? value : undefined;
  };
  return <QuoteDesignScreen designId={id("designId")} shopId={id("shopId")} />;
}

export default function QuoteDesignPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <QuoteDesignStep />
    </Suspense>
  );
}
