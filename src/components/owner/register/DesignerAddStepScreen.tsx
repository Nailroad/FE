/*
 * 사장님 페이지 - 디자이너 등록 (4/4) > 디자이너 정보 등록 (8447)
 * 화면 전체 - 확인 시 등록 단계 디자이너 목록에 추가 후 4/4로 돌아감 (/my/shop/register/designer/new)
 */
"use client";

import { useRouter } from "next/navigation";

import DesignerForm from "@/components/owner/designer/DesignerForm";
import { saveDesigner } from "@/components/owner/ownerShopSave";
import { useShopRegister } from "@/components/owner/register/ShopRegisterProvider";

export default function DesignerAddStepScreen() {
  const router = useRouter();
  const { target, designers, setDesigners } = useShopRegister();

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
