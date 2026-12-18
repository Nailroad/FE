import { Suspense } from "react";

import MyScreen from "@/components/my/MyScreen";
import OwnerMyContent from "@/components/my/OwnerMyContent";
import { mockOwnerShopStates } from "@/mocks/my/owner";
import { mockMyProfile } from "@/mocks/my/profile";

async function MyPageContent({ searchParams }: PageProps<"/my">) {
  const { shopStatus } = await searchParams;
  const ownerState = typeof shopStatus === "string" && Object.hasOwn(mockOwnerShopStates, shopStatus)
    ? mockOwnerShopStates[shopStatus]
    : undefined;

  return (
    <MyScreen
      profile={mockMyProfile}
      ownerContent={ownerState && <OwnerMyContent state={ownerState} />}
    />
  );
}

export default function MyPage(props: PageProps<"/my">) {
  return (
    <Suspense fallback={<MyScreen profile={mockMyProfile} />}>
      <MyPageContent {...props} />
    </Suspense>
  );
}
