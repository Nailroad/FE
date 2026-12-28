"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  type ReactNode,
  Suspense,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import ContentNotice from "@/components/common/ContentNotice";
import { useOwnerShopManagement } from "@/hooks/useOwnerShopManagement";
import type { OwnerShopResponse, ShopDetailResponse } from "@/types/shop";

import type { ShopBasicInfo, ShopDesigner, ShopMenu } from "./shopInfo";
import { fromDesignerResponse, fromOwnerShop, fromShopPrices } from "./shopMapper";

type ShopManagementValue = {
  shopId: number;
  completedSteps: number;
  basic: ShopBasicInfo;
  savedBasic: ShopBasicInfo;
  setBasic: (basic: ShopBasicInfo | null) => void;
  menus: ShopMenu[];
  setMenus: (menus: ShopMenu[] | null) => void;
  designers: ShopDesigner[];
  photosReadOnly: boolean;
  showSavedToast: () => void;
};

const ShopManagementContext = createContext<ShopManagementValue | null>(null);
const REGISTER_STEPS = ["basic", "price", "design", "designer"];

export function ShopManagementProvider(props: { children: ReactNode; registration?: boolean }) {
  return (
    <Suspense fallback={<ContentNotice loading message="샵 정보를 불러오고 있어요." />}>
      <ShopManagementGate {...props} />
    </Suspense>
  );
}

function ShopManagementGate({
  children,
  registration = false,
}: {
  children: ReactNode;
  registration?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { session, ownerShop, detail } = useOwnerShopManagement();
  const user = session.data?.user;
  const shop = ownerShop.data;
  const allowed = shop?.approvalStatus === "APPROVED";
  const nextStep =
    allowed && registration ? REGISTER_STEPS[Math.min(shop.completedSteps, 3)] : undefined;
  const currentStep = REGISTER_STEPS.indexOf(pathname.split("/")[4]);
  const redirectPath =
    allowed &&
    registration &&
    (pathname === "/my/shop/register" || currentStep > Math.min(shop.completedSteps, 3))
      ? `/my/shop/register/${nextStep}`
      : undefined;

  useEffect(() => {
    if (redirectPath) router.replace(redirectPath);
  }, [redirectPath, router]);

  if (session.isPending) return <ContentNotice loading message="로그인 상태를 확인하고 있어요." />;
  if (session.isError)
    return (
      <ContentNotice
        error
        message="로그인 상태를 확인하지 못했어요."
        onRetry={() => void session.refetch()}
      />
    );
  if (!user)
    return (
      <Link href="/login" className="p-medium underline">
        로그인하기
      </Link>
    );
  if (user.accountType !== "SHOP_OWNER" || !user.onboardingComplete)
    return <ContentNotice error message="사장님 계정으로 이용해 주세요." />;
  if (ownerShop.isPending) return <ContentNotice loading message="샵 정보를 불러오고 있어요." />;
  if (ownerShop.isError && ownerShop.data === undefined)
    return (
      <ContentNotice
        error
        message="샵 정보를 불러오지 못했어요."
        onRetry={() => void ownerShop.refetch()}
      />
    );
  if (!allowed)
    return (
      <div className="p-medium flex flex-col gap-3">
        <p>승인된 샵만 정보를 등록하거나 수정할 수 있어요.</p>
        <Link href="/my" className="underline">
          마이페이지로 이동
        </Link>
      </div>
    );
  if (detail.isPending) return <ContentNotice loading message="샵 상세 정보를 불러오고 있어요." />;
  if (detail.isError && !detail.data)
    return (
      <ContentNotice
        error
        message="샵 상세 정보를 불러오지 못했어요."
        onRetry={() => void detail.refetch()}
      />
    );
  if (shop.completedSteps > 0 && !detail.data)
    return (
      <ContentNotice
        loading={detail.isFetching}
        error={!detail.isFetching}
        message={
          detail.isFetching
            ? "저장된 샵 정보를 확인하고 있어요."
            : "샵 상세 정보를 불러오지 못했어요."
        }
        onRetry={() => void detail.refetch()}
      />
    );
  if (redirectPath) return <ContentNotice loading message="샵 정보 등록 화면으로 이동하고 있어요." />;

  return (
    <ManagementContent
      key={`${user.userId}:${shop.shopId}`}
      shop={shop}
      detail={detail.data ?? null}
    >
      {children}
    </ManagementContent>
  );
}

function ManagementContent({
  children,
  shop,
  detail,
}: {
  children: ReactNode;
  shop: OwnerShopResponse;
  detail: ShopDetailResponse | null;
}) {
  const savedBasic = useMemo(() => fromOwnerShop(shop, detail), [shop, detail]);
  const savedMenus = useMemo(() => {
    const items = detail ? fromShopPrices(detail) : [];
    return items.length ? items : [{ id: "menu-0", name: "" }];
  }, [detail]);
  const designers = useMemo(() => shop.designers.map(fromDesignerResponse), [shop.designers]);
  const [basic, setBasic] = useState<ShopBasicInfo | null>(null);
  const [menus, setMenus] = useState<ShopMenu[] | null>(null);
  const [toast, setToast] = useState(0);
  const timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timeout.current), []);

  function showSavedToast() {
    clearTimeout(timeout.current);
    setToast(Date.now());
    timeout.current = setTimeout(() => setToast(0), 2000);
  }

  return (
    <ShopManagementContext.Provider
      value={{
        shopId: shop.shopId,
        completedSteps: shop.completedSteps,
        basic: basic ?? savedBasic,
        savedBasic,
        setBasic,
        menus: menus ?? savedMenus,
        setMenus,
        designers,
        photosReadOnly: savedBasic.photos.some((photo) => !photo.imageKey),
        showSavedToast,
      }}
    >
      {children}
      {toast > 0 && (
        <div
          key={toast}
          role="status"
          className="rounded-medium typo-body2-medium pointer-events-none fixed bottom-[100px] left-1/2 z-50 -translate-x-1/2 bg-gray-800 px-4 py-2.5 whitespace-nowrap text-white motion-safe:animate-[toast-fade-out_ease-out_forwards]"
          style={{ animationDuration: "2000ms" }}
        >
          저장되었습니다.
        </div>
      )}
    </ShopManagementContext.Provider>
  );
}

export function useShopManagement() {
  const context = useContext(ShopManagementContext);
  if (!context) throw new Error("샵 정보 화면에서만 사용할 수 있어요.");
  return context;
}
