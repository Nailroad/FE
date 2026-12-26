"use client";

import { useRouter } from "next/navigation";

import DesignerForm from "@/components/owner/designer/DesignerForm";
import { useShopRegister } from "@/components/owner/register/ShopRegisterProvider";
import { useShopManagementActions } from "@/hooks/useOwnerShopManagement";

export default function DesignerAddStepScreen() {
  const router = useRouter();
  const { shopId, showSavedToast } = useShopRegister();
  const actions = useShopManagementActions(shopId);

  return (
    <DesignerForm
      title="디자이너 정보 등록"
      saving={actions.isPending}
      error={actions.error?.message}
      onSubmit={async (designer) => {
        await actions.save({ type: "designer", value: designer, existing: false });
        showSavedToast();
        router.replace("/my/shop/register/designer");
      }}
    />
  );
}
