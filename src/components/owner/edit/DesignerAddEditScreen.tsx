/*
 * 사장님 페이지 - 샵 정보 수정 > 디자이너 탭 > 디자이너 정보 등록
 * 화면 전체 - 확인 시 디자이너 추가 후 디자이너 탭으로 돌아감 (/my/shop/edit/designer/new)
 */
"use client";

import { useRouter } from "next/navigation";

import DesignerForm from "@/components/owner/designer/DesignerForm";
import { useShopEdit } from "@/components/owner/edit/ShopEditProvider";
import { saveDesigner } from "@/components/owner/ownerShopSave";

/** 확인 = 디자이너 등록 API (POST /shops/{shopId}/designers) */
export default function DesignerAddEditScreen() {
  const router = useRouter();
  const { target, designers, setDesigners } = useShopEdit();

  return (
    <DesignerForm
      title="디자이너 정보 등록"
      onSubmit={async (designer) => {
        const saved = await saveDesigner(target, designer, true);
        if (designer.photo?.file) URL.revokeObjectURL(designer.photo.src);
        setDesigners([...designers, saved]);
        router.back();
      }}
    />
  );
}
