"use client";

import Image from "next/image";

import { ApiError } from "@/apis/client";
import ContentNotice from "@/components/common/ContentNotice";
import MyBackBar from "@/components/my/MyBackBar";
import { useEvent } from "@/hooks/useEvents";

export default function EventDetailScreen({ eventId }: { eventId: number }) {
  const query = useEvent(eventId);
  const event = query.data;
  const unavailable = query.error instanceof ApiError && query.error.status === 404;

  return (
    <main className="bg-gray-0 flex flex-1 flex-col pt-[env(safe-area-inset-top)]">
      <MyBackBar title="이벤트" href="/home" />
      {query.isPending ? (
        <ContentNotice message="이벤트를 불러오고 있어요." />
      ) : unavailable ? (
        <ContentNotice error message="이벤트를 찾을 수 없어요." />
      ) : event ? (
        <article className="flex flex-col pb-8">
          <div className="px-medium flex flex-col gap-2 py-4">
            <h2 className="typo-heading1-semibold text-gray-900">{event.title}</h2>
            <p className="typo-body2-medium text-gray-600">
              <time dateTime={event.startDate}>{event.startDate}</time> ~{" "}
              <time dateTime={event.endDate}>{event.endDate}</time>
            </p>
          </div>
          {event.detailImageUrls.map((imageUrl, index) => (
            <Image
              key={`${imageUrl}-${index}`}
              src={imageUrl}
              alt={`${event.title} 상세 이미지 ${index + 1}`}
              width={480}
              height={480}
              sizes="(max-width: 480px) 100vw, 480px"
              unoptimized
              className="h-auto w-full"
            />
          ))}
          {event.detailImageUrls.length === 0 && event.imageUrl && (
            <Image
              src={event.imageUrl}
              alt={event.title}
              width={480}
              height={480}
              unoptimized
              className="h-auto w-full"
            />
          )}
        </article>
      ) : (
        <ContentNotice
          error
          message="이벤트를 불러오지 못했어요."
          onRetry={() => void query.refetch()}
        />
      )}
    </main>
  );
}
