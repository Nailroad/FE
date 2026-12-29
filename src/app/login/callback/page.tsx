import { Suspense } from "react";

import AuthEntry from "@/components/auth/AuthEntry";
import PageLoading from "@/components/common/PageLoading";

async function Callback({ searchParams }: Pick<PageProps<"/login/callback">, "searchParams">) {
  const { error } = await searchParams;
  return <AuthEntry callback failed={error !== undefined} />;
}

export default function LoginCallbackPage({ searchParams }: PageProps<"/login/callback">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <Callback searchParams={searchParams} />
    </Suspense>
  );
}
