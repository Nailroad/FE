import type { ReactNode } from "react";

import { QuoteProvider } from "@/components/quote/QuoteProvider";

export default function QuoteLayout({ children }: { children: ReactNode }) {
  return <QuoteProvider>{children}</QuoteProvider>;
}
