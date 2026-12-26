/*
 * 사장님 페이지 - 샵 정보 등록 시작 (/my/shop/register)
 * 끝낸 다음 단계로 이동 (다 끝냈으면 수정 화면)
 */
"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { useShopRegister } from "@/components/owner/register/ShopRegisterProvider";

const STEP_PATHS = ["basic", "price", "design", "designer"];

export default function ShopRegisterResume() {
  const router = useRouter();
  const { completedSteps } = useShopRegister();

  useEffect(() => {
    router.replace(
      completedSteps >= STEP_PATHS.length
        ? "/my/shop/edit/basic"
        : `/my/shop/register/${STEP_PATHS[completedSteps]}`,
    );
  }, [completedSteps, router]);

  return null;
}
