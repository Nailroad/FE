/* 샵 상세 - 디자인 탭 */
"use client";

import defaultPhoto from "@/assets/images/default_photo.png";
import ContentNotice from "@/components/common/ContentNotice";
import DesignMasonry from "@/components/design/DesignMasonry";
import { useDesignLike } from "@/hooks/useDesignLike";
import { DEFAULT_IMAGE_SIZE } from "@/hooks/useImageSizes";
import { usePublicShopDesigns } from "@/hooks/usePublicShopDesigns";
import type { Design } from "@/types/design";
import type { ShopDetailResponse } from "@/types/shop";

export default function DesignTab({ shop }: { shop: ShopDetailResponse }) {
  const query = usePublicShopDesigns(shop.shopId);
  const { changeLike, pending, error } = useDesignLike();

  // TODO(mock): 서버에 데이터가 생기면 삭제
  if (shop.shopId < 0) return <ContentNotice message="등록된 디자인이 없어요." />;
  if (query.isPending) return <ContentNotice message="불러오는 중..." />;
  if (query.isError)
    return (
      <ContentNotice
        message="디자인을 불러오지 못했어요."
        error
        onRetry={() => void query.refetch()}
      />
    );

  const designs: Design[] = (query.data ?? []).map((item) => {
    const validSize = item.image_width > 0 && item.image_height > 0;
    return {
      id: item.designId,
      name: item.name,
      imageUrl: item.designImageUrl || defaultPhoto.src,
      width: validSize ? item.image_width : DEFAULT_IMAGE_SIZE.width,
      height: validSize ? item.image_height : DEFAULT_IMAGE_SIZE.height,
      bookmarked: item.isLiked,
    };
  });

  if (designs.length === 0) return <ContentNotice message="등록된 디자인이 없어요." />;

  return (
    <div className="pt-medium">
      <DesignMasonry
        designs={designs}
        preserveOrder
        onBookmarkChange={changeLike}
        bookmarkDisabled={pending}
      />
      {error && (
        <p role="alert" className="px-medium typo-body2-medium text-center text-gray-600">
          {error.message}
        </p>
      )}
    </div>
  );
}
