"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

import QuoteDesignScreen from "@/components/quote/design/QuoteDesignScreen";

function QuoteDesignStep() {
  const value = Number(useSearchParams().get("designId"));
  const designId = Number.isInteger(value) && value > 0 ? value : undefined;
  return <QuoteDesignScreen designId={designId} />;
}

export default function QuoteDesignPage() {
  return (
    <Suspense>
      <QuoteDesignStep />
    </Suspense>
  );
}
