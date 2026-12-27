import Image from "next/image";
import type { ReactNode } from "react";

import MyBackBar from "@/components/my/MyBackBar";
import InfoCard from "@/components/quote/confirm/InfoCard";

import { reservationDesignRows } from "./reservationPresentation";

export const reservationHref = "/matching?tab=reservation";

export function DetailLayout({
  title,
  back,
  children,
}: {
  title: string;
  back: string;
  children: ReactNode;
}) {
  return (
    <main className="bg-gray-0 flex flex-1 flex-col pt-[env(safe-area-inset-top)] [&_a[href]]:cursor-pointer">
      <MyBackBar title={title} href={back} />
      {children}
    </main>
  );
}

export function DetailHeading({ title, description }: { title: string; description?: string }) {
  return (
    <div className="flex flex-col gap-1">
      <h2 className="typo-heading1-semibold">{title}</h2>
      {description && <p className="typo-body1-medium text-gray-600">{description}</p>}
    </div>
  );
}

export function DesignDetails({
  imageUrl,
  design,
}: {
  imageUrl: string | null;
  design: Parameters<typeof reservationDesignRows>[0];
}) {
  return (
    <>
      {imageUrl && (
        <Image
          src={imageUrl}
          alt="견적 요청 네일 디자인"
          width={343}
          height={280}
          unoptimized
          className="rounded-medium2 aspect-[343/280] w-full object-cover"
        />
      )}
      <InfoCard title="디자인 정보" rows={reservationDesignRows(design)} compact />
    </>
  );
}
