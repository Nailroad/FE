import { notFound } from "next/navigation";
import { Suspense } from "react";

import PageLoading from "@/components/common/PageLoading";
import MagazineDetailScreen from "@/components/magazine/MagazineDetailScreen";

async function Content({ params }: Pick<PageProps<"/magazine/[id]">, "params">) {
  const { id } = await params;
  const magazineId = Number(id);

  if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(magazineId)) notFound();

  return <MagazineDetailScreen magazineId={magazineId} />;
}

export default function MagazineDetailPage({ params }: PageProps<"/magazine/[id]">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <Content params={params} />
    </Suspense>
  );
}
