"use client";

import { ApiError } from "@/apis/client";
import ContentNotice from "@/components/common/ContentNotice";
import TopBar from "@/components/common/TopBar";
import { useMagazine } from "@/hooks/useMagazines";

import MagazineBackButton from "./MagazineBackButton";
import MagazineGallery from "./MagazineGallery";

export default function MagazineDetailScreen({ magazineId }: { magazineId: number }) {
  const query = useMagazine(magazineId);
  const magazine = query.data;
  const unavailable = query.error instanceof ApiError && query.error.status === 404;

  return (
    <main className="bg-gray-0 flex flex-1 flex-col pt-[env(safe-area-inset-top)]">
      <TopBar title="매거진" left={<MagazineBackButton fallbackHref="/magazine" />} />
      {query.isPending ? (
        <ContentNotice message="매거진을 불러오고 있어요." />
      ) : unavailable ? (
        <ContentNotice error message="매거진을 찾을 수 없어요." />
      ) : magazine ? (
        <article className="mt-0.5">
          {magazine.imageUrls.length > 0 && (
            <MagazineGallery
              key={magazine.magazineId}
              images={magazine.imageUrls}
              title={magazine.title}
            />
          )}
          <div className="flex flex-col gap-2 px-4 pt-4 pb-8">
            <h2 className="typo-heading2-semibold text-gray-900">{magazine.title}</h2>
            <p className="typo-body2-medium whitespace-pre-line text-gray-900">
              {magazine.content}
            </p>
          </div>
        </article>
      ) : (
        <ContentNotice
          error
          message="매거진을 불러오지 못했어요."
          onRetry={() => void query.refetch()}
        />
      )}
    </main>
  );
}
