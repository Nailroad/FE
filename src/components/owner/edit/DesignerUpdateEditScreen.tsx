"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";

import DesignerForm from "@/components/owner/designer/DesignerForm";
import { useShopEdit } from "@/components/owner/edit/ShopEditProvider";
import { useShopManagementActions } from "@/hooks/useOwnerShopManagement";

export default function DesignerUpdateEditScreen() {
  const router = useRouter();
  const { designerId } = useParams<{ designerId: string }>();
  const { shopId, designers, showSavedToast } = useShopEdit();
  const actions = useShopManagementActions(shopId);
  const designer = designers.find((item) => item.id === designerId);

  useEffect(() => {
    if (!designer && !actions.isPending) router.replace("/my/shop/edit/designer");
  }, [designer, router, actions.isPending]);

  if (!designer) return null;

  return (
    <DesignerForm
      key={designer.id}
      title="디자이너 정보 수정"
      initialValue={designer}
      saving={actions.isPending}
      error={actions.error?.message}
      onSubmit={async (value) => {
        await actions.save({ type: "designer", value, existing: true });
        showSavedToast();
        router.replace("/my/shop/edit/designer");
      }}
      onDelete={async () => {
        await actions.save({ type: "removeDesigner", designerId: Number(designerId) });
        showSavedToast();
        router.replace("/my/shop/edit/designer");
      }}
    />
  );
}
