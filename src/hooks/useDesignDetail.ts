import { useQuery } from "@tanstack/react-query";

import { getDesignDetail } from "@/apis/design";
import { useAuthSession } from "@/hooks/useAuthSession";

/** 디자인 상세 조회 */
export function useDesignDetail(designId: number) {
  const session = useAuthSession();
  const auth = session.data;
  return useQuery({
    queryKey: ["design", designId, auth?.user.userId],
    queryFn: () => getDesignDetail(designId, auth?.accessToken),
    enabled: Number.isInteger(designId) && designId > 0 && !session.isPending,
  });
}
