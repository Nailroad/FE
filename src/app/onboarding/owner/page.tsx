import { Suspense } from "react";

import OwnerShopScreen from "@/components/onboarding/OwnerShopScreen";

async function OwnerOnboardingContent({ searchParams }: Pick<PageProps<"/onboarding/owner">, "searchParams">) {
  const { from } = await searchParams;
  return <OwnerShopScreen fromMy={from === "my"} />;
}

export default function OwnerOnboardingPage({ searchParams }: PageProps<"/onboarding/owner">) {
  return (
    <Suspense>
      <OwnerOnboardingContent searchParams={searchParams} />
    </Suspense>
  );
}
