import { apiGet } from "@/apis/client";
import type { DesignLikeItem, LikePage, ShopLikeItem } from "@/types/likes";

export function getDesignLikes(accessToken: string, cursor?: number) {
  return apiGet<LikePage<DesignLikeItem>>(
    "/api/v1/users/me/likes/designs",
    { cursor, size: 20 },
    accessToken,
  );
}

export function getShopLikes(accessToken: string, cursor?: number) {
  return apiGet<LikePage<ShopLikeItem>>(
    "/api/v1/users/me/likes/shops",
    { cursor, size: 20 },
    accessToken,
  );
}
