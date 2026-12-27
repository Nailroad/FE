import { type ReactNode, Suspense } from "react";

import AdminAccess from "@/components/admin/AdminAccess";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense>
      <AdminAccess>{children}</AdminAccess>
    </Suspense>
  );
}
