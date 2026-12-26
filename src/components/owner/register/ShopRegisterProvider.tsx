/*
 * 사장님 페이지 - 샵 정보 등록 (1/4 ~ 4/4 공통)
 * 입력값 보관함 - 단계(주소)를 넘어가도 값 유지 (register/layout.tsx에서 감쌈)
 */
"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";

import OwnerShopLoader, { type OwnerShopData } from "@/components/owner/OwnerShopLoader";
import type { ShopBasicInfo, ShopDesigner, ShopMenu, ShopPhoto } from "@/components/owner/shopInfo";
import {
  fromDesignerResponse,
  fromShopDetail,
  fromShopPrices,
} from "@/components/owner/shopMapper";

type ShopRegisterValue = {
  /** 저장 API에 넘길 값 */
  target: { accessToken: string; shopId: number };
  /** 끝낸 단계 수 0~4 ("이어서 등록하기") */
  completedSteps: number;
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

/** 내 샵 조회 + 샵 상세 조회 값으로 시작 (중간에 나갔다 와도 저장한 단계까지는 채워짐) */
export function ShopRegisterProvider({ children }: { children: ReactNode }) {
  return (
    <OwnerShopLoader>
      {(data) => <ShopRegisterState data={data}>{children}</ShopRegisterState>}
    </OwnerShopLoader>
  );
}

function ShopRegisterState({ data, children }: { data: OwnerShopData; children: ReactNode }) {
  const { accessToken, owner, detail } = data;
  const [basic, setBasic] = useState(() => fromShopDetail(detail, owner.shopOwnerPhone));
  // 피그마처럼 빈 줄 하나로 시작
  const [menus, setMenus] = useState<ShopMenu[]>(() => {
    const saved = fromShopPrices(detail);
    return saved.length > 0 ? saved : [{ id: "menu-0", name: "" }];
  });
  // 등록한 디자인은 다시 불러올 API가 없어서 빈 목록으로 시작
  const [portfolio, setPortfolio] = useState<ShopPhoto[]>([]);
  const [designers, setDesigners] = useState(() =>
    (detail.designers ?? []).map(fromDesignerResponse),
  );

  const value = useMemo(
    () => ({
      target: { accessToken, shopId: owner.shopId },
      completedSteps: owner.completedSteps ?? 0,
      basic,
      setBasic,
      menus,
      setMenus,
      portfolio,
      setPortfolio,
      designers,
      setDesigners,
    }),
    [accessToken, owner.shopId, owner.completedSteps, basic, menus, portfolio, designers],
  );

  return <ShopRegisterContext.Provider value={value}>{children}</ShopRegisterContext.Provider>;
}

export function useShopRegister() {
  const context = useContext(ShopRegisterContext);
  if (!context)
    throw new Error("useShopRegister는 ShopRegisterProvider 안에서만 사용할 수 있어요.");
  return context;
}
