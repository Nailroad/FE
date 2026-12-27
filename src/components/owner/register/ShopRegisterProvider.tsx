"use client";

import type { ReactNode } from "react";

import {
  ShopManagementProvider,
  useShopManagement,
} from "@/components/owner/ShopManagementProvider";

export function ShopRegisterProvider({ children }: { children: ReactNode }) {
  return <ShopManagementProvider registration>{children}</ShopManagementProvider>;
}

export const useShopRegister = useShopManagement;
