import { useQuery } from "@tanstack/react-query";

import { ApiError } from "@/apis/client";
import { getDesignDetail } from "@/apis/design";
import { useAuthSession } from "@/hooks/useAuthSession";

/** 디자인 상세 조회 */
export function useDesignDetail(designId: number) {
  const session = useAuthSession();
  const auth = session.isError ? undefined : session.data;
  return useQuery({
    queryKey: ["design", designId, auth?.user.userId],
    queryFn: () => {
      if (designId < 0) {
        throw new ApiError("DESIGN_NOT_FOUND", "디자인을 찾을 수 없어요.", 404);
      }
      return getDesignDetail(designId, auth?.accessToken);
    },
    enabled: Number.isInteger(designId) && designId !== 0 && !session.isPending,
  });
}
