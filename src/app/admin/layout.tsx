import type { Metadata } from "next";
import { type ReactNode, Suspense } from "react";

import AdminAccess from "@/components/admin/AdminAccess";

export const metadata: Metadata = {
  title: "Nailroad Admin",
  manifest: "/admin.webmanifest",
  appleWebApp: { capable: true, title: "Nailroad Admin", statusBarStyle: "default" },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense>
      <AdminAccess>{children}</AdminAccess>
    </Suspense>
  );
}
