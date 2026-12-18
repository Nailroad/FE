import type { ReactNode } from "react";

import { ShopRegisterProvider } from "@/components/owner/register/ShopRegisterProvider";

export default function ShopRegisterLayout({ children }: { children: ReactNode }) {
  return <ShopRegisterProvider>{children}</ShopRegisterProvider>;
}
