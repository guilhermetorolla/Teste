import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import type { CultureValue } from "@/data/types";
import { mapCultureValue, type ApiCultureValue } from "@/data/api-types";

export const cultureKeys = {
  all: ["culture-values"] as const,
  list: () => [...cultureKeys.all, "list"] as const,
};

export function useCultureValues() {
  return useQuery({
    queryKey: cultureKeys.list(),
    queryFn: async () => {
      const data = await apiFetch<ApiCultureValue[]>("/culture-values");
      return data.map(mapCultureValue);
    },
    staleTime: 1000 * 60 * 30,
  });
}
