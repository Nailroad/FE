import { Suspense } from "react";

import PageLoading from "@/components/common/PageLoading";
import OwnerShopScreen from "@/components/onboarding/OwnerShopScreen";

async function OwnerOnboardingContent({ searchParams }: Pick<PageProps<"/onboarding/owner">, "searchParams">) {
  const { from } = await searchParams;
  return <OwnerShopScreen fromMy={from === "my"} />;
}

export default function OwnerOnboardingPage({ searchParams }: PageProps<"/onboarding/owner">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <OwnerOnboardingContent searchParams={searchParams} />
    </Suspense>
  );
}
