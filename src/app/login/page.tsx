import { Suspense } from "react";

import LoginScreen from "@/components/auth/LoginScreen";

async function LoginResult({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  const { error } = await searchParams;
  return <LoginScreen failed={error !== undefined} />;
}

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <Suspense fallback={<LoginScreen />}>
      <LoginResult searchParams={searchParams} />
    </Suspense>
  );
}
