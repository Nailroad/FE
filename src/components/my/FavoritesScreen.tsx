"use client";

import { useIsMutating } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import defaultPhoto from "@/assets/images/default_photo.png";
import ContentNotice from "@/components/common/ContentNotice";
import Tab from "@/components/common/Tab";
import DesignMasonry from "@/components/design/DesignMasonry";
import HeartIcon from "@/components/icons/HeartIcon";
import { useAuthSession } from "@/hooks/useAuthSession";
import { useDesignLike } from "@/hooks/useDesignLike";
import { DEFAULT_IMAGE_SIZE } from "@/hooks/useImageSizes";
import { useDesignLikes, useShopLikes } from "@/hooks/useLikes";
import { useShopLike } from "@/hooks/useShopLike";
import { rememberMyLogin } from "@/utils/myLoginReturn";

import MyBackBar from "./MyBackBar";
import MyEmptyState from "./MyEmptyState";

const tabs = [
  { value: "design", label: "디자인" },
  { value: "shop", label: "네일샵" },
] as const;

export default function FavoritesScreen() {
  const [tab, setTab] = useState<(typeof tabs)[number]["value"]>("design");
  const session = useAuthSession();
  const user = session.data?.user;
  const router = useRouter();

  useEffect(() => {
    if (session.isSuccess && !user) {
      rememberMyLogin();
      router.replace("/login");
    } else if (user && !user.onboardingComplete) {
      router.replace("/signup");
    }
  }, [session.isSuccess, user, router]);

  return (
    <main className="bg-gray-0 flex flex-1 flex-col pt-[env(safe-area-inset-top)]">
      <MyBackBar title="나의 찜" href="/my" />
      <Tab items={tabs} value={tab} onChange={setTab} className="px-medium mt-0.5" />
      {session.isError ? (
        <ContentNotice
          error
          message="로그인 상태를 확인하지 못했어요."
          onRetry={() => void session.refetch()}
        />
      ) : !user?.onboardingComplete ? (
        <ContentNotice message="로그인 상태를 확인하고 있어요." />
      ) : tab === "design" ? (
        <FavoriteDesigns />
      ) : (
        <FavoriteShops />
      )}
    </main>
  );
}

function FavoriteDesigns() {
  const query = useDesignLikes();
  const { changeLike, pending, error } = useDesignLike();
  const items = query.data?.pages.flatMap((page) => page.items) ?? [];
  const designs = items.map((item) => ({
    id: item.designId,
    imageUrl: item.designImageUrl || defaultPhoto.src,
    bookmarked: true,
    ...(item.image_width && item.image_height && item.image_width > 0 && item.image_height > 0
      ? { width: item.image_width, height: item.image_height }
      : DEFAULT_IMAGE_SIZE),
  }));

  if (query.isPending) return <ContentNotice message="찜한 디자인을 불러오고 있어요." />;
  if (query.isError && !query.data)
    return (
      <ContentNotice
        error
        message="찜한 디자인을 불러오지 못했어요."
        onRetry={() => void query.refetch()}
      />
    );

  return (
    <>
      {designs.length === 0 ? (
        <MyEmptyState
          title="찜한 디자인이 없어요"
          description={"다양한 디자인을 둘러보고\n마음에 드는 디자인을 찜해보세요"}
          href="/design"
          action="디자인 둘러보기"
        />
      ) : (
        <div>
          <p className="px-medium typo-body2-medium my-3">
            {query.data?.pages[0]?.totalCount ?? items.length}개
          </p>
          <DesignMasonry
            designs={designs}
            bookmarkDisabled={pending}
            onBookmarkChange={changeLike}
          />
        </div>
      )}
      {error && <ContentNotice error message={error.message} />}
      {query.isError && query.data && !query.isFetchNextPageError && (
        <ContentNotice
          error
          message="찜 목록을 갱신하지 못했어요."
          onRetry={() => void query.refetch()}
        />
      )}
      {query.hasNextPage && (
        <MoreButton
          pending={query.isFetchingNextPage}
          failed={query.isFetchNextPageError}
          onClick={() => void query.fetchNextPage()}
        />
      )}
    </>
  );
}

function FavoriteShops() {
  const query = useShopLikes();
  const changeLike = useShopLike();
  const pending = useIsMutating({ mutationKey: ["shop-like"] }) > 0;
  const [error, setError] = useState<string>();
  const shops = query.data?.pages.flatMap((page) => page.items) ?? [];

  if (query.isPending) return <ContentNotice message="찜한 네일샵을 불러오고 있어요." />;
  if (query.isError && !query.data)
    return (
      <ContentNotice
        error
        message="찜한 네일샵을 불러오지 못했어요."
        onRetry={() => void query.refetch()}
      />
    );

  return (
    <>
      {shops.length === 0 ? (
        <MyEmptyState
          title="찜한 네일샵이 없어요"
          description={"다양한 샵을 둘러보고\n마음에 드는 네일샵을 찜해보세요"}
          href="/shop"
          action="샵 둘러보기"
        />
      ) : (
        <div className="px-medium">
          <p className="typo-body2-medium my-3">
            {query.data?.pages[0]?.totalCount ?? shops.length}개
          </p>
          <ul className="gap-medium2 grid grid-cols-2">
            {shops.map((shop) => (
              <li key={shop.shopId} className="min-w-0">
                <div className="rounded-medium relative aspect-[166/104] overflow-hidden bg-gray-100">
                  <Link
                    href={"/shop/" + shop.shopId}
                    className="absolute inset-0"
                    aria-label={shop.shopName}
                  >
                    <Image
                      src={shop.shopImageUrl || defaultPhoto.src}
                      alt=""
                      fill
                      sizes="(max-width: 480px) 50vw, 240px"
                      className="object-cover"
                      unoptimized
                    />
                  </Link>
                  <button
                    type="button"
                    aria-label={shop.shopName + " 찜 해제"}
                    disabled={pending}
                    className="absolute top-2 right-2 cursor-pointer disabled:cursor-default"
                    onClick={() => {
                      setError(undefined);
                      changeLike(shop.shopId, false, (failure) => setError(failure.message));
                    }}
                  >
                    <HeartIcon active />
                  </button>
                </div>
                <Link href={"/shop/" + shop.shopId} className="block">
                  <p className="typo-body2-semibold mt-2 truncate">{shop.shopName}</p>
                  <p className="typo-caption1-medium truncate text-gray-600">{shop.shopAddress}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      {error && <ContentNotice error message={error} />}
      {query.isError && query.data && !query.isFetchNextPageError && (
        <ContentNotice
          error
          message="찜 목록을 갱신하지 못했어요."
          onRetry={() => void query.refetch()}
        />
      )}
      {query.hasNextPage && (
        <MoreButton
          pending={query.isFetchingNextPage}
          failed={query.isFetchNextPageError}
          onClick={() => void query.fetchNextPage()}
        />
      )}
    </>
  );
}

function MoreButton({
  pending,
  failed,
  onClick,
}: {
  pending: boolean;
  failed: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={pending}
      onClick={onClick}
      className="typo-body2-medium mx-auto my-4 block cursor-pointer underline disabled:cursor-default"
    >
      {pending ? "불러오는 중..." : failed ? "다시 시도" : "더보기"}
    </button>
  );
}
