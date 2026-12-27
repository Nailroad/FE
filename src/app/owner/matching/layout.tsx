import type { ReactNode } from "react";

import OwnerMatchingAccess from "@/components/owner/matching/OwnerMatchingAccess";

export default function OwnerMatchingLayout({ children }: { children: ReactNode }) {
  return <OwnerMatchingAccess>{children}</OwnerMatchingAccess>;
}
