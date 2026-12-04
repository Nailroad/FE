import type { ReactNode } from "react";

import QuoteGuard from "@/components/quote/QuoteGuard";
import { QuoteProvider } from "@/components/quote/QuoteProvider";

export default function QuoteLayout({ children }: { children: ReactNode }) {
  return (
    <QuoteProvider>
      <QuoteGuard>{children}</QuoteGuard>
    </QuoteProvider>
  );
}
