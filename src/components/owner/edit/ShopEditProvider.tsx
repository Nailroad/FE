/*
 * 사장님 페이지 - 샵 정보 수정 (탭 4개 공통)
 * 저장된 샵 정보 보관함 - 탭에서 "저장"을 눌러야 여기에 반영됨 (edit/layout.tsx에서 감쌈)
 */
"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";

import type { ShopBasicInfo, ShopDesigner, ShopMenu, ShopPhoto } from "@/components/owner/shopInfo";
import { MOCK_SHOP_INFO } from "@/mocks/owner";

type ShopEditValue = {
  basic: ShopBasicInfo;
  setBasic: (basic: ShopBasicInfo) => void;
  menus: ShopMenu[];
  setMenus: (menus: ShopMenu[]) => void;
  portfolio: ShopPhoto[];
  setPortfolio: (portfolio: ShopPhoto[]) => void;
  designers: ShopDesigner[];
  setDesigners: (designers: ShopDesigner[]) => void;
};

const ShopEditContext = createContext<ShopEditValue | null>(null);

/** TODO: 내 샵 조회 API로 처음 값 채우기, 저장은 PATCH /shops/{shopId} */
export function ShopEditProvider({ children }: { children: ReactNode }) {
  const [basic, setBasic] = useState(MOCK_SHOP_INFO.basic);
  const [menus, setMenus] = useState(MOCK_SHOP_INFO.menus);
  const [portfolio, setPortfolio] = useState(MOCK_SHOP_INFO.portfolio);
  const [designers, setDesigners] = useState(MOCK_SHOP_INFO.designers);

  const value = useMemo(
    () => ({ basic, setBasic, menus, setMenus, portfolio, setPortfolio, designers, setDesigners }),
    [basic, menus, portfolio, designers],
  );

  return <ShopEditContext.Provider value={value}>{children}</ShopEditContext.Provider>;
}

export function useShopEdit() {
  const context = useContext(ShopEditContext);
  if (!context) throw new Error("useShopEdit는 ShopEditProvider 안에서만 사용할 수 있어요.");
  return context;
}
