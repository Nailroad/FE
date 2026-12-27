import { useQuery } from "@tanstack/react-query";

import { getDesignFilters } from "@/apis/design";

export function useDesignFilters() {
  return useQuery({
    queryKey: ["design-filters"],
    queryFn: getDesignFilters,
  });
}
