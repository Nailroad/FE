/*
 * 사장님 페이지 - 샵 정보 등록 (1/4 ~ 4/4 공통)
 * 입력값 보관함 - 단계(주소)를 넘어가도 값 유지 (register/layout.tsx에서 감쌈)
 */
"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";

import type { ShopBasicInfo, ShopDesigner, ShopMenu, ShopPhoto } from "@/components/owner/shopInfo";
import { MOCK_OWNER_PHONE, MOCK_SHOP_LOCATION } from "@/mocks/owner";

type ShopRegisterValue = {
  basic: ShopBasicInfo;
  setBasic: (basic: ShopBasicInfo) => void;
  menus: ShopMenu[];
  setMenus: (menus: ShopMenu[]) => void;
  portfolio: ShopPhoto[];
  setPortfolio: (portfolio: ShopPhoto[]) => void;
  designers: ShopDesigner[];
  setDesigners: (designers: ShopDesigner[]) => void;
};

const ShopRegisterContext = createContext<ShopRegisterValue | null>(null);

/** TODO: 단계별 저장 API 나오면 서버 값으로 시작 ("이어서 등록하기") */
export function ShopRegisterProvider({ children }: { children: ReactNode }) {
  const [basic, setBasic] = useState<ShopBasicInfo>({
    photos: [],
    ownerPhone: MOCK_OWNER_PHONE,
    hours: {},
    storePhone: "",
    intro: "",
    events: [],
    facilities: [],
    location: MOCK_SHOP_LOCATION,
  });
  // 피그마처럼 빈 줄 하나로 시작
  const [menus, setMenus] = useState<ShopMenu[]>([{ id: "menu-0", name: "" }]);

  const [portfolio, setPortfolio] = useState<ShopPhoto[]>([]);
  const [designers, setDesigners] = useState<ShopDesigner[]>([]);

  const value = useMemo(
    () => ({ basic, setBasic, menus, setMenus, portfolio, setPortfolio, designers, setDesigners }),
    [basic, menus, portfolio, designers],
  );

  return <ShopRegisterContext.Provider value={value}>{children}</ShopRegisterContext.Provider>;
}

export function useShopRegister() {
  const context = useContext(ShopRegisterContext);
  if (!context)
    throw new Error("useShopRegister는 ShopRegisterProvider 안에서만 사용할 수 있어요.");
  return context;
}
