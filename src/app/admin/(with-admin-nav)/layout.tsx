import { type ReactNode, Suspense } from "react";

import AdminNavBar from "@/components/admin/AdminNavBar";

export default function AdminNavLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="flex flex-1 flex-col pb-[calc(56px+max(8px,env(safe-area-inset-bottom)))]">
        {children}
      </div>
      <Suspense>
        <AdminNavBar />
      </Suspense>
    </>
  );
}
