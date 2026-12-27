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
  const selectedType = MEMBER_TYPES.find(({ value }) => value === memberType);

  if (!selectedType) notFound();

  return <SignupDetailsScreen previousHref="/signup" memberType={selectedType.value} />;
}
