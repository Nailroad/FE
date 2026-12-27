import { MOCK_DESIGNS } from "@/mocks/designs";
import { MOCK_PREVIEW_SHOP_DETAILS } from "@/mocks/shop/preview";
import type { DesignDetailResponse, DesignListItem } from "@/types/design";

// TODO(mock): 서버에 데이터가 생기면 삭제
export const MOCK_PREVIEW_DESIGN_DETAILS: DesignDetailResponse[] =
  MOCK_PREVIEW_SHOP_DETAILS.flatMap((shop, shopIndex) =>
    MOCK_DESIGNS.slice(shopIndex * 2, shopIndex * 2 + 2).map((design, index) => ({
      designId: -11001 - shopIndex * 2 - index,
      shopId: shop.shopId,
      name: "예시 네일 디자인",
      designImageUrl: design.imageUrl,
      image_width: design.width,
      image_height: design.height,
      styles: [{ code: "ONE_TONE", label: "원톤" }],
      shapes: [{ code: "SQUARE", label: "스퀘어" }],
      colors: [],
      hashtags: [],
      isLiked: false,
      shopName: shop.shopName,
      shopAddress: shop.shopAddress,
      likeCount: 0,
    })),
  );

// TODO(mock): 서버에 데이터가 생기면 삭제
export const MOCK_PREVIEW_DESIGNS: DesignListItem[] = MOCK_PREVIEW_DESIGN_DETAILS.map(
  ({
    designId,
    shopId,
    name,
    designImageUrl,
    image_width,
    image_height,
    styles,
    shapes,
    colors,
    isLiked,
  }) => ({
    designId,
    shopId,
    name,
    designImageUrl,
    image_width,
    image_height,
    styles,
    shapes,
    colors,
    isLiked,
  }),
);
