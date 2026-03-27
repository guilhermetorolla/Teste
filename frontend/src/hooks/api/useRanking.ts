import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import type { RankingEntry } from "@/data/types";
import { mapRankingEntry, type ApiRankingEntry, type ApiDashboardStats } from "@/data/api-types";

export const rankingKeys = {
  list: () => ["ranking", "list"] as const,
};

export const dashboardKeys = {
  overview: ["dashboard", "overview"] as const,
};

export function useRanking() {
  return useQuery({
    queryKey: rankingKeys.list(),
    queryFn: async (): Promise<RankingEntry[]> => {
      const data = await apiFetch<ApiRankingEntry[]>("/ranking?limit=50");
      return data.map(mapRankingEntry);
    },
  });
}

export function useDashboardStats() {
  return useQuery({
    queryKey: dashboardKeys.overview,
    queryFn: () => apiFetch<ApiDashboardStats>("/dashboard/overview"),
  });
}
