/*
 * 사장님 페이지 - 디자이너 등록 (4/4) > 디자이너 정보 수정
 * 화면 전체 - 기존 정보 채운 폼, 확인 시 목록에서 교체 후 4/4로 돌아감 (/my/shop/register/designer/[designerId])
 */
"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";

import DesignerForm from "@/components/owner/designer/DesignerForm";
import { saveDesigner } from "@/components/owner/ownerShopSave";
import { useShopRegister } from "@/components/owner/register/ShopRegisterProvider";

export default function DesignerEditStepScreen() {
  const router = useRouter();
  const { designerId } = useParams<{ designerId: string }>();
  const { target, designers, setDesigners } = useShopRegister();
  const designer = designers.find((d) => d.id === designerId);

  // 새로고침 등으로 입력값이 사라졌으면 목록으로
  useEffect(() => {
    if (!designer) router.replace("/my/shop/register/designer");
  }, [designer, router]);

  if (!designer) return null;

  return (
    <DesignerForm
      title="디자이너 정보 수정"
      initialValue={designer}
      onSubmit={async (next) => {
        const saved = await saveDesigner(target, next, false);
        if (next.photo?.file) URL.revokeObjectURL(next.photo.src);
        setDesigners(designers.map((d) => (d.id === next.id ? saved : d)));
        router.back();
      }}
    />
  );
}
