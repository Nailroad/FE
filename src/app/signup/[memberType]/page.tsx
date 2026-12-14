import { notFound } from "next/navigation";

import { MEMBER_TYPES } from "@/components/auth/options";
import SignupDetailsScreen from "@/components/auth/SignupDetailsScreen";

export function generateStaticParams() {
  return MEMBER_TYPES.map(({ value }) => ({ memberType: value }));
}

export default async function SignupDetailsPage({
  params,
}: {
  params: Promise<{ memberType: string }>;
}) {
  const { memberType } = await params;

  if (!MEMBER_TYPES.some(({ value }) => value === memberType)) notFound();

  return <SignupDetailsScreen previousHref="/signup" />;
}
