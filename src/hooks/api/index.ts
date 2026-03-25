import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import type { Feedback, RankingEntry } from "@/data/types";

// Mock data
const mockFeedbacks: Feedback[] = [
  { id: "fb-1", fromId: "mock-2", fromName: "Carlos Eduardo Lima", fromAvatar: "https://api.dicebear.com/8.x/avataaars/svg?seed=CarlosEduardo", toId: "mock-1", toName: "Ana Beatriz Costa", toAvatar: "https://api.dicebear.com/8.x/avataaars/svg?seed=AnaBeatriz", toDepartment: "Recursos Humanos", valueId: "v1", valueName: "Colaboração", message: "Excelente trabalho na integração dos novos colaboradores!", coins: 5, status: "approved", createdAt: "2025-03-15T10:30:00Z" },
  { id: "fb-2", fromId: "mock-3", fromName: "Fernanda Oliveira", fromAvatar: "https://api.dicebear.com/8.x/avataaars/svg?seed=FernandaOliveira", toId: "mock-4", toName: "Rafael Mendes", toAvatar: "https://api.dicebear.com/8.x/avataaars/svg?seed=RafaelMendes", toDepartment: "Tecnologia", valueId: "v2", valueName: "Inovação", message: "O novo design do dashboard ficou incrível, parabéns!", coins: 8, status: "approved", createdAt: "2025-03-14T14:20:00Z" },
  { id: "fb-3", fromId: "mock-1", fromName: "Ana Beatriz Costa", fromAvatar: "https://api.dicebear.com/8.x/avataaars/svg?seed=AnaBeatriz", toId: "mock-2", toName: "Carlos Eduardo Lima", toAvatar: "https://api.dicebear.com/8.x/avataaars/svg?seed=CarlosEduardo", toDepartment: "Tecnologia", valueId: "v3", valueName: "Excelência", message: "Entrega do projeto antes do prazo com qualidade excepcional.", coins: 10, status: "pending", createdAt: "2025-03-16T09:00:00Z" },
];

const mockRanking: RankingEntry[] = [
  { rank: 1, employeeId: "mock-1", name: "Ana Beatriz Costa", avatar: "https://api.dicebear.com/8.x/avataaars/svg?seed=AnaBeatriz", department: "Recursos Humanos", points: 142 },
  { rank: 2, employeeId: "mock-2", name: "Carlos Eduardo Lima", avatar: "https://api.dicebear.com/8.x/avataaars/svg?seed=CarlosEduardo", department: "Tecnologia", points: 98 },
  { rank: 3, employeeId: "mock-3", name: "Fernanda Oliveira", avatar: "https://api.dicebear.com/8.x/avataaars/svg?seed=FernandaOliveira", department: "Financeiro", points: 76 },
  { rank: 4, employeeId: "mock-4", name: "Rafael Mendes", avatar: "https://api.dicebear.com/8.x/avataaars/svg?seed=RafaelMendes", department: "Tecnologia", points: 53 },
  { rank: 5, employeeId: "mock-5", name: "Juliana Ferreira", avatar: "https://api.dicebear.com/8.x/avataaars/svg?seed=JulianaFerreira", department: "Comercial", points: 31 },
];

const mockDashboardStats = {
  totalCoins: 1247,
  totalFeedbacks: 89,
  activeEmployees: 4,
  topValue: "Colaboração",
  coinsThisMonth: 156,
  feedbacksThisMonth: 12,
};

export const feedbackKeys = {
  all: ["feedbacks"] as const,
  list: (filters?: Record<string, string>) => [...feedbackKeys.all, "list", filters] as const,
};

export const rankingKeys = {
  list: () => ["ranking", "list"] as const,
};

export const dashboardKeys = {
  overview: ["dashboard", "overview"] as const,
};

export function useFeedbacks(status?: string) {
  return useQuery({
    queryKey: feedbackKeys.list(status ? { status } : undefined),
    queryFn: async (): Promise<Feedback[]> => {
      try {
        const qs = status ? `?status=${status.toUpperCase()}&limit=100` : "?limit=100";
        const result = await apiFetch<any>(`/feedbacks${qs}`);
        return result;
      } catch {
        return status ? mockFeedbacks.filter(f => f.status === status) : mockFeedbacks;
      }
    },
    retry: false,
  });
}

export function useRanking() {
  return useQuery({
    queryKey: rankingKeys.list(),
    queryFn: async (): Promise<RankingEntry[]> => {
      try {
        return await apiFetch<RankingEntry[]>("/ranking?limit=50");
      } catch {
        return mockRanking;
      }
    },
    retry: false,
  });
}

export function useDashboardStats() {
  return useQuery({
    queryKey: dashboardKeys.overview,
    queryFn: async () => {
      try {
        return await apiFetch<typeof mockDashboardStats>("/dashboard/overview");
      } catch {
        return mockDashboardStats;
      }
    },
    retry: false,
  });
}

export function useCultureValues() {
  return useQuery({
    queryKey: ["culture-values"],
    queryFn: async () => {
      try {
        return await apiFetch<any[]>("/culture-values");
      } catch {
        return [
          { id: "v1", name: "Colaboração", description: "Trabalho em equipe", icon: "🤝", color: "blue", usageCount: 45 },
          { id: "v2", name: "Inovação", description: "Pensar diferente", icon: "💡", color: "yellow", usageCount: 32 },
          { id: "v3", name: "Excelência", description: "Busca pela qualidade", icon: "⭐", color: "gold", usageCount: 28 },
        ];
      }
    },
    retry: false,
  });
}
