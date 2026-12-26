"use client";

import type { ReactNode } from "react";

import {
  ShopManagementProvider,
  useShopManagement,
} from "@/components/owner/ShopManagementProvider";

export function ShopEditProvider({ children }: { children: ReactNode }) {
  return <ShopManagementProvider>{children}</ShopManagementProvider>;
}

export const useShopEdit = useShopManagement;
