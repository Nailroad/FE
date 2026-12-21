import type { ReactNode } from "react";

import { ShopEditProvider } from "@/components/owner/edit/ShopEditProvider";

export default function ShopEditLayout({ children }: { children: ReactNode }) {
  return <ShopEditProvider>{children}</ShopEditProvider>;
}
