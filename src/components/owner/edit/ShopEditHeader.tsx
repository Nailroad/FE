/*
 * 사장님 페이지 - 샵 정보 수정 (탭 4개 공통)
 * 상단 영역 - 뒤로가기 + "샵 정보 수정" + 탭 (기본 정보 / 가격 정보 / 디자인 / 디자이너)
 */
"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import ShopDeleteDialog from "@/components/common/ShopDeleteDialog";
import TopBar from "@/components/common/TopBar";
import NavArrowBackIcon from "@/components/icons/NavArrowBackIcon";
import { useDeleteOwnerShop } from "@/hooks/useOwnerShop";

import { useShopEdit } from "./ShopEditProvider";

export type ShopEditTab = "basic" | "price" | "design" | "designer";

const TABS = [
  { value: "basic", label: "기본 정보" },
  { value: "price", label: "가격 정보" },
  { value: "design", label: "디자인" },
  { value: "designer", label: "디자이너" },
] as const;

/** 탭마다 주소가 따로 있음 (/my/shop/edit/basic 등) → 마이페이지 메뉴에서 바로 진입 */
export default function ShopEditHeader({ tab }: { tab: ShopEditTab }) {
  const router = useRouter();
  const { shopId } = useShopEdit();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const removeShop = useDeleteOwnerShop();

  async function confirm() {
    if (removeShop.isPending) return;
    try {
      await removeShop.mutateAsync(shopId);
      router.replace("/home");
    } catch {
      // 서버 오류는 삭제 모달에 표시
    }
  }

  return (
    <>
      <TopBar
        title="샵 정보 수정"
        className="grid-cols-[56px_minmax(0,1fr)_56px]! [&>span:last-child]:w-full [&>span:last-child]:justify-end"
        right={
          <button
            type="button"
            className="typo-body2-medium text-primary-500 cursor-pointer whitespace-nowrap"
            disabled={shopId <= 0 || removeShop.isPending}
            onClick={() => {
              removeShop.reset();
              setConfirmDelete(true);
            }}
          >
            샵 삭제
          </button>
        }
        left={
          <button
            type="button"
            aria-label="이전 페이지"
            onClick={() => router.back()}
            className="cursor-pointer text-gray-900"
          >
            <NavArrowBackIcon />
          </button>
        }
      />
      {/* 공통 Tab은 body1 글씨라 피그마(body2) 규격으로 따로 그림 */}
      <div role="tablist" className="px-medium gap-large flex h-12">
        {TABS.map((item) => {
          const active = item.value === tab;
          return (
            <button
              key={item.value}
              type="button"
              role="tab"
              aria-selected={active}
              // replace: 탭을 오가도 뒤로가기 한 번에 마이페이지로
              onClick={() => router.replace(`/my/shop/edit/${item.value}`)}
              className={`relative flex-1 cursor-pointer py-3.5 ${
                active ? "typo-body2-semibold text-black" : "typo-body2-medium text-gray-500"
              }`}
            >
              {item.label}
              {active && <span className="absolute inset-x-0 bottom-0 h-[2px] bg-black" />}
            </button>
          );
        })}
      </div>
      {confirmDelete && (
        <ShopDeleteDialog
          loading={removeShop.isPending}
          error={removeShop.error?.message}
          onCancel={() => setConfirmDelete(false)}
          onConfirm={() => void confirm()}
        />
      )}
    </>
  );
}
