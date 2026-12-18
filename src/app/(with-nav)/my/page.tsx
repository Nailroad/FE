import { cookies } from "next/headers";
import { Suspense } from "react";

import MyScreen from "@/components/my/MyScreen";
import OwnerMyContent from "@/components/my/OwnerMyContent";
import { MOCK_OWNER_APPLICATION_COOKIE, mockOwnerShopStates } from "@/mocks/my/owner";
import { mockMyProfile } from "@/mocks/my/profile";

async function MyPageContent({ searchParams }: PageProps<"/my">) {
  const [{ shopStatus }, cookieStore] = await Promise.all([searchParams, cookies()]);
  const hasPendingApplication = cookieStore.get(MOCK_OWNER_APPLICATION_COOKIE)?.value === "pending";
  const ownerState = typeof shopStatus === "string" && Object.hasOwn(mockOwnerShopStates, shopStatus)
    ? mockOwnerShopStates[shopStatus]
    : hasPendingApplication ? mockOwnerShopStates.pending : undefined;

  return (
    <MyScreen
      profile={mockMyProfile}
      ownerContent={ownerState && <OwnerMyContent state={ownerState} />}
    />
  );
}

export default function MyPage(props: PageProps<"/my">) {
  return (
    <Suspense>
      <MyPageContent {...props} />
    </Suspense>
  );
}
