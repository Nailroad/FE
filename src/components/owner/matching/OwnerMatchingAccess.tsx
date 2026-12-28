"use client";

import { useRouter } from "next/navigation";
import { type ReactNode, useEffect } from "react";

import ContentNotice from "@/components/common/ContentNotice";
import { useAuthSession } from "@/hooks/useAuthSession";
import { saveMatchingMode } from "@/utils/matchingMode";

export default function OwnerMatchingAccess({ children }: { children: ReactNode }) {
  const router = useRouter();
  const session = useAuthSession();
  const user = session.data?.user;
  const ownerId = user?.accountType === "SHOP_OWNER" ? user.userId : undefined;

  useEffect(() => {
    if (!session.isSuccess) return;
    if (ownerId === undefined) router.replace("/matching");
    else saveMatchingMode(ownerId, "owner");
  }, [ownerId, router, session.isSuccess]);

  if (session.isError) {
    return (
      <ContentNotice
        error
        message="계정 정보를 확인하지 못했어요."
        onRetry={() => void session.refetch()}
      />
    );
  }

  if (ownerId === undefined) return <ContentNotice loading message="불러오는 중이에요." />;
  return children;
}
