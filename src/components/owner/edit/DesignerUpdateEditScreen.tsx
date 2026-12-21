/*
 * 사장님 페이지 - 샵 정보 수정 > 디자이너 탭 > 디자이너 정보 수정
 * 화면 전체 - 기존 정보 채운 폼, 확인 시 교체 후 디자이너 탭으로 (/my/shop/edit/designer/[designerId])
 */
"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";

import DesignerForm from "@/components/owner/designer/DesignerForm";
import { useShopEdit } from "@/components/owner/edit/ShopEditProvider";

/** TODO: 디자이너 수정 API (POST /shops/{shopId}/designers/{designerId}) */
export default function DesignerUpdateEditScreen() {
  const router = useRouter();
  const { designerId } = useParams<{ designerId: string }>();
  const { designers, setDesigners } = useShopEdit();
  const designer = designers.find((d) => d.id === designerId);

  // 없는 디자이너면 디자이너 탭으로
  useEffect(() => {
    if (!designer) router.replace("/my/shop/edit/designer");
  }, [designer, router]);

  if (!designer) return null;

  return (
    <DesignerForm
      title="디자이너 정보 수정"
      initialValue={designer}
      onSubmit={(next) => {
        if (designer.photo?.file && designer.photo !== next.photo) {
          URL.revokeObjectURL(designer.photo.src);
        }
        setDesigners(designers.map((d) => (d.id === next.id ? next : d)));
        router.back();
      }}
    />
  );
}
