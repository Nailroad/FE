import { DEFAULT_MAP_CENTER } from "@/components/quote/map/defaultCenter";
import type { QuoteDraft } from "@/components/quote/QuoteProvider";
import { selectedCandidateShops } from "@/components/quote/schedule/availability";

import { useNearbyShops } from "./useNearbyShops";
import { useShopDetail } from "./useShopDetail";

export function useQuoteAvailability(draft: QuoteDraft) {
  const multi = draft.requestType === "multi";
  const direct = useShopDetail(multi ? 0 : (draft.shopId ?? 0));
  const nearby = useNearbyShops(
    draft.region ?? DEFAULT_MAP_CENTER,
    draft.radiusKm ?? 1,
    multi && !!draft.region && !!draft.radiusKm,
  );
  const query = multi ? nearby : direct;
  const shops = multi
    ? selectedCandidateShops(nearby.data?.shops ?? [], draft.shopIds ?? [])
    : direct.data?.status === "OPERATING"
      ? [direct.data]
      : null;

  return { shops, isPending: query.isPending, isError: query.isError, refetch: query.refetch };
}
