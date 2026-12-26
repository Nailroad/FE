/*
 * 사장님 페이지 - 샵 정보 수정 (탭 4개 공통)
 * 저장된 샵 정보 보관함 - 탭에서 "저장"을 눌러야 여기에 반영됨 (edit/layout.tsx에서 감쌈)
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
import { MOCK_SHOP_INFO } from "@/mocks/owner";

type ShopEditValue = {
  /** 저장 API에 넘길 값 */
  target: { accessToken: string; shopId: number };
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

/** 내 샵 조회 + 샵 상세 조회 값으로 시작 */
export function ShopEditProvider({ children }: { children: ReactNode }) {
  return (
    <OwnerShopLoader>
      {(data) => <ShopEditState data={data}>{children}</ShopEditState>}
    </OwnerShopLoader>
  );
}

function ShopEditState({ data, children }: { data: OwnerShopData; children: ReactNode }) {
  const { accessToken, owner, detail } = data;
  const [basic, setBasic] = useState(() => fromShopDetail(detail, owner.shopOwnerPhone));
  const [menus, setMenus] = useState(() => fromShopPrices(detail));
  // TODO: 샵 디자인 목록 API 나오면 교체 (백엔드 추가 예정)
  const [portfolio, setPortfolio] = useState(MOCK_SHOP_INFO.portfolio);
  const [designers, setDesigners] = useState(() =>
    (detail.designers ?? []).map(fromDesignerResponse),
  );

  const value = useMemo(
    () => ({
      target: { accessToken, shopId: owner.shopId },
      basic,
      setBasic,
      menus,
      setMenus,
      portfolio,
      setPortfolio,
      designers,
      setDesigners,
    }),
    [accessToken, owner.shopId, basic, menus, portfolio, designers],
  );

  return <ShopEditContext.Provider value={value}>{children}</ShopEditContext.Provider>;
}

export function useShopEdit() {
  const context = useContext(ShopEditContext);
  if (!context) throw new Error("useShopEdit는 ShopEditProvider 안에서만 사용할 수 있어요.");
  return context;
}
