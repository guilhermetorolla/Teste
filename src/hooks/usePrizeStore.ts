import { useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch, USE_MOCK } from "@/lib/api";
import type { Prize } from "@/data/prizeTypes";

const seedPrizes: Prize[] = [
  { id: "prize-1", name: "Day Off", description: "Um dia de folga remunerado.", requiredCoins: 100, category: "Benefício", status: "active", imageUrl: "", note: "", order: 0 },
  { id: "prize-2", name: "Vale Presente R$50", description: "Vale presente em loja parceira.", requiredCoins: 200, category: "Produto", status: "active", imageUrl: "", note: "", order: 1 },
  { id: "prize-3", name: "Curso Online", description: "Acesso a um curso online.", requiredCoins: 350, category: "Treinamento", status: "active", imageUrl: "", note: "", order: 2 },
  { id: "prize-4", name: "Jantar para Dois", description: "Experiência gastronômica.", requiredCoins: 500, category: "Experiência", status: "active", imageUrl: "", note: "", order: 3 },
];

const prizeKeys = {
  all: ["prizes"] as const,
  list: () => [...prizeKeys.all, "list"] as const,
};

export function usePrizeStore() {
  const queryClient = useQueryClient();

  const { data: prizes = [] } = useQuery({
    queryKey: prizeKeys.list(),
    queryFn: async (): Promise<Prize[]> => {
      if (USE_MOCK) return seedPrizes;
      try {
        const result = await apiFetch<any[]>("/prizes");
        return result.map((p: any, i: number) => ({
          id: p.id,
          name: p.name,
          description: p.description ?? "",
          requiredCoins: p.cost ?? p.requiredCoins ?? 0,
          category: p.category ?? "Geral",
          status: p.active !== false ? "active" as const : "inactive" as const,
          imageUrl: p.imageUrl ?? "",
          note: p.note ?? "",
          order: p.order ?? i,
        }));
      } catch {
        return seedPrizes;
      }
    },
    retry: false,
    staleTime: 30_000,
  });

  const addMutation = useMutation({
    mutationFn: async (p: Omit<Prize, "id" | "order">) => {
      if (USE_MOCK) return;
      return apiFetch("/prizes", {
        method: "POST",
        body: JSON.stringify({
          name: p.name,
          description: p.description,
          cost: p.requiredCoins,
          stock: 999,
          imageUrl: p.imageUrl || undefined,
          active: p.status === "active",
        }),
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: prizeKeys.all }),
  });

  const editMutation = useMutation({
    mutationFn: async ({ id, ...p }: { id: string } & Partial<Prize>) => {
      if (USE_MOCK) return;
      return apiFetch(`/prizes/${id}`, {
        method: "PUT",
        body: JSON.stringify({
          name: p.name,
          description: p.description,
          cost: p.requiredCoins,
          imageUrl: p.imageUrl,
          active: p.status === "active",
        }),
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: prizeKeys.all }),
  });

  const removeMutation = useMutation({
    mutationFn: async (id: string) => {
      if (USE_MOCK) return;
      return apiFetch(`/prizes/${id}`, { method: "DELETE" });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: prizeKeys.all }),
  });

  const toggleMutation = useMutation({
    mutationFn: async (id: string) => {
      if (USE_MOCK) return;
      const prize = prizes.find((p) => p.id === id);
      if (!prize) return;
      return apiFetch(`/prizes/${id}`, {
        method: "PUT",
        body: JSON.stringify({ active: prize.status !== "active" }),
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: prizeKeys.all }),
  });

  const addPrize = useCallback((p: Omit<Prize, "id" | "order">) => {
    // Optimistic update
    queryClient.setQueryData<Prize[]>(prizeKeys.list(), (old = []) => [
      ...old,
      { ...p, id: `prize-${Date.now()}`, order: old.length },
    ]);
    addMutation.mutate(p);
  }, [addMutation, queryClient]);

  const editPrize = useCallback((id: string, p: Partial<Prize>) => {
    queryClient.setQueryData<Prize[]>(prizeKeys.list(), (old = []) =>
      old.map((x) => (x.id === id ? { ...x, ...p } : x))
    );
    editMutation.mutate({ id, ...p });
  }, [editMutation, queryClient]);

  const removePrize = useCallback((id: string) => {
    queryClient.setQueryData<Prize[]>(prizeKeys.list(), (old = []) =>
      old.filter((x) => x.id !== id)
    );
    removeMutation.mutate(id);
  }, [removeMutation, queryClient]);

  const toggleStatus = useCallback((id: string) => {
    queryClient.setQueryData<Prize[]>(prizeKeys.list(), (old = []) =>
      old.map((x) => (x.id === id ? { ...x, status: x.status === "active" ? "inactive" as const : "active" as const } : x))
    );
    toggleMutation.mutate(id);
  }, [toggleMutation, queryClient]);

  return { prizes, addPrize, editPrize, removePrize, toggleStatus };
}
