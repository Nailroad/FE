import { notFound } from "next/navigation";
import { Suspense } from "react";

import PageLoading from "@/components/common/PageLoading";
import EventDetailScreen from "@/components/home/EventDetailScreen";

export const instant = false;

async function Content({ params }: Pick<PageProps<"/banner/[id]">, "params">) {
  const { id } = await params;
  const eventId = Number(id);

  if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(eventId)) notFound();

  return <EventDetailScreen eventId={eventId} />;
}

export default function BannerPage({ params }: PageProps<"/banner/[id]">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <Content params={params} />
    </Suspense>
  );
}
