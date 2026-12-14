"use client";

import { useQueries } from "@tanstack/react-query";
import Image, { type StaticImageData } from "next/image";
import { useState } from "react";

import { getDesignDetail } from "@/apis/design";
import Tab from "@/components/common/Tab";
import DesignMasonry from "@/components/design/DesignMasonry";
import HeartIcon from "@/components/icons/HeartIcon";
import { useBookmarks } from "@/hooks/useBookmarks";
import { DEFAULT_IMAGE_SIZE, useImageSizes } from "@/hooks/useImageSizes";

import MyBackBar from "./MyBackBar";
import MyEmptyState from "./MyEmptyState";

const tabs = [
  { value: "design", label: "디자인" },
  { value: "shop", label: "네일샵" },
] as const;

type FavoriteShop = {
  id: string;
  name: string;
  region: string;
  image: StaticImageData;
  imagePosition?: string;
};

export default function FavoritesScreen({ initialShops }: { initialShops: FavoriteShop[] }) {
  const [tab, setTab] = useState<(typeof tabs)[number]["value"]>("design");
  const [shops, setShops] = useState(initialShops);

  return (
    <main className="bg-gray-0 flex flex-1 flex-col pt-[env(safe-area-inset-top)]">
      <MyBackBar title="나의 찜" href="/my" />
      <Tab items={tabs} value={tab} onChange={setTab} className="px-medium mt-0.5" />
      {tab === "design" ? (
        <FavoriteDesigns />
      ) : shops.length === 0 ? (
        <MyEmptyState
          title="찜한 네일샵이 없어요"
          description={"다양한 샵을 둘러보고\n마음에 드는 네일샵을 찜해보세요"}
          href="/shop"
          action="샵 둘러보기"
        />
      ) : (
        <div className="px-medium">
          <p className="typo-body2-medium my-3">{shops.length}개</p>
          <ul className="gap-medium2 grid grid-cols-2">
            {shops.map((shop) => (
              <li key={shop.id} className="min-w-0">
                <div className="rounded-medium relative aspect-[166/104] overflow-hidden bg-gray-100">
                  <Image
                    src={shop.image}
                    alt=""
                    fill
                    sizes="(max-width: 480px) 50vw, 240px"
                    className="object-cover"
                    style={{ objectPosition: shop.imagePosition }}
                    unoptimized
                  />
                  <button
                    type="button"
                    aria-label={`${shop.name} 찜 해제`}
                    className="absolute top-2 right-2 cursor-pointer"
                    onClick={() =>
                      setShops((previous) => previous.filter(({ id }) => id !== shop.id))
                    }
                  >
                    <HeartIcon active />
                  </button>
                </div>
                <p className="typo-body2-semibold mt-2 truncate">{shop.name}</p>
                <p className="typo-caption1-medium truncate text-gray-600">{shop.region}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </main>
  );
}

function FavoriteDesigns() {
  const { ids, setBookmarked } = useBookmarks();
  const designIds = [...new Set(ids)].filter((id) => Number.isInteger(id) && id > 0);
  const queries = useQueries({
    queries: designIds.map((id) => ({
      queryKey: ["design", id],
      queryFn: () => getDesignDetail(id),
    })),
  });

  const images = queries.flatMap(({ data }, index) =>
    data?.designImageUrl ? [{ id: designIds[index], url: data.designImageUrl }] : [],
  );
  const sizes = useImageSizes(images);
  const designs = images.map(({ id, url }) => ({
    id,
    imageUrl: url,
    bookmarked: true,
    ...(sizes[id] ?? DEFAULT_IMAGE_SIZE),
  }));

  if (designIds.length === 0) {
    return (
      <MyEmptyState
        title="찜한 디자인이 없어요"
        description={"다양한 디자인을 둘러보고\n마음에 드는 디자인을 찜해보세요"}
        href="/design"
        action="디자인 둘러보기"
      />
    );
  }

  const failed = queries.filter(({ isError }) => isError);
  return (
    <div>
      <p className="px-medium typo-body2-medium my-3">{designIds.length}개</p>
      <DesignMasonry designs={designs} onBookmarkChange={setBookmarked} />
      {queries.some(({ isPending }) => isPending) && (
        <p role="status" className="px-medium typo-body2-medium py-4 text-center text-gray-600">
          찜한 디자인을 불러오는 중이에요.
        </p>
      )}
      {failed.length > 0 && (
        <div className="px-medium typo-body2-medium py-4 text-center text-gray-600">
          <p>일부 디자인을 불러오지 못했어요.</p>
          <button
            type="button"
            className="mt-1 cursor-pointer underline"
            onClick={() => failed.forEach((query) => void query.refetch())}
          >
            다시 시도
          </button>
        </div>
      )}
    </div>
  );
}
