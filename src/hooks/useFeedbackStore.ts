import { useCallback, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch, USE_MOCK } from "@/lib/api";
import type { FeedbackEntry, WalletEntry } from "@/data/feedbackTypes";

// ── Mock seed data (used when API is unavailable) ──────────────────────────

const seedFeedbacks: FeedbackEntry[] = [
  {
    id: "fb-seed-1", fromId: "mock-2", fromName: "Carlos Eduardo Lima",
    fromAvatar: "https://api.dicebear.com/8.x/avataaars/svg?seed=CarlosEduardo",
    fromDepartment: "Tecnologia",
    toId: "mock-1", toName: "Ana Beatriz Costa",
    toAvatar: "https://api.dicebear.com/8.x/avataaars/svg?seed=AnaBeatriz",
    toDepartment: "Recursos Humanos",
    type: "reconhecimento", title: "Integração exemplar",
    message: "Excelente trabalho na integração dos novos colaboradores!",
    coins: 15, visibility: "public", linkedValueId: "", linkedValueTitle: "Colaboração",
    createdAt: "2025-03-15T10:30:00Z",
  },
  {
    id: "fb-seed-2", fromId: "mock-3", fromName: "Fernanda Oliveira",
    fromAvatar: "https://api.dicebear.com/8.x/avataaars/svg?seed=FernandaOliveira",
    fromDepartment: "Financeiro",
    toId: "mock-4", toName: "Rafael Mendes",
    toAvatar: "https://api.dicebear.com/8.x/avataaars/svg?seed=RafaelMendes",
    toDepartment: "Tecnologia",
    type: "destaque", title: "Design incrível",
    message: "O novo design do dashboard ficou incrível, parabéns!",
    coins: 10, visibility: "public", linkedValueId: "", linkedValueTitle: "Inovação",
    createdAt: "2025-03-14T14:20:00Z",
  },
  {
    id: "fb-seed-3", fromId: "mock-1", fromName: "Ana Beatriz Costa",
    fromAvatar: "https://api.dicebear.com/8.x/avataaars/svg?seed=AnaBeatriz",
    fromDepartment: "Recursos Humanos",
    toId: "mock-2", toName: "Carlos Eduardo Lima",
    toAvatar: "https://api.dicebear.com/8.x/avataaars/svg?seed=CarlosEduardo",
    toDepartment: "Tecnologia",
    type: "superacao", title: "Entrega antecipada",
    message: "Entrega do projeto antes do prazo com qualidade excepcional.",
    coins: 20, visibility: "public", linkedValueId: "", linkedValueTitle: "Excelência",
    createdAt: "2025-03-16T09:00:00Z",
  },
  {
    id: "fb-seed-4", fromId: "mock-4", fromName: "Rafael Mendes",
    fromAvatar: "https://api.dicebear.com/8.x/avataaars/svg?seed=RafaelMendes",
    fromDepartment: "Tecnologia",
    toId: "mock-3", toName: "Fernanda Oliveira",
    toAvatar: "https://api.dicebear.com/8.x/avataaars/svg?seed=FernandaOliveira",
    toDepartment: "Financeiro",
    type: "agradecimento", title: "Suporte financeiro ágil",
    message: "Obrigado pela rapidez na análise do orçamento do novo projeto.",
    coins: 8, visibility: "public", linkedValueId: "", linkedValueTitle: "Agilidade",
    createdAt: "2025-03-13T16:45:00Z",
  },
];

function buildWalletFromFeedbacks(feedbacks: FeedbackEntry[]): WalletEntry[] {
  return feedbacks.flatMap((fb) => [
    { id: `w-r-${fb.id}`, userId: fb.toId, feedbackId: fb.id, coins: fb.coins, type: "received" as const, fromName: fb.fromName, createdAt: fb.createdAt },
    { id: `w-s-${fb.id}`, userId: fb.fromId, feedbackId: fb.id, coins: fb.coins, type: "sent" as const, toName: fb.toName, createdAt: fb.createdAt },
  ]);
}

// ── Local persistence for mock mode ────────────────────────────────────────

const MOCK_FB_KEY = "reconhece:mock_feedbacks";

function loadMockFeedbacks(): FeedbackEntry[] {
  try {
    const raw = localStorage.getItem(MOCK_FB_KEY);
    return raw ? JSON.parse(raw) : seedFeedbacks;
  } catch {
    return seedFeedbacks;
  }
}

function saveMockFeedbacks(feedbacks: FeedbackEntry[]) {
  localStorage.setItem(MOCK_FB_KEY, JSON.stringify(feedbacks));
}

// ── Query keys ─────────────────────────────────────────────────────────────

const feedbackKeys = {
  all: ["feedbacks"] as const,
  list: () => [...feedbackKeys.all, "list"] as const,
};

// ── Hook ────────────────────────────────────────────────────────────────────

export function useFeedbackStore() {
  const queryClient = useQueryClient();

  // Fetch feedbacks from API with mock fallback
  const { data: feedbacks = [] } = useQuery({
    queryKey: feedbackKeys.list(),
    queryFn: async (): Promise<FeedbackEntry[]> => {
      if (USE_MOCK) return loadMockFeedbacks();
      try {
        const result = await apiFetch<any[]>("/feedbacks?limit=200");
        return result.map((f: any) => ({
          id: f.id,
          fromId: f.fromUserId ?? f.fromId,
          fromName: f.fromUser?.name ?? f.fromName ?? "",
          fromAvatar: f.fromUser?.avatarUrl ?? f.fromAvatar ?? `https://api.dicebear.com/8.x/avataaars/svg?seed=${f.fromUser?.name ?? "user"}`,
          fromDepartment: f.fromUser?.department?.name ?? f.fromDepartment ?? "Geral",
          toId: f.toUserId ?? f.toId,
          toName: f.toUser?.name ?? f.toName ?? "",
          toAvatar: f.toUser?.avatarUrl ?? f.toAvatar ?? `https://api.dicebear.com/8.x/avataaars/svg?seed=${f.toUser?.name ?? "user"}`,
          toDepartment: f.toUser?.department?.name ?? f.toDepartment ?? "Geral",
          type: f.type?.toLowerCase() ?? "reconhecimento",
          title: f.title ?? "",
          message: f.message ?? "",
          coins: f.coins ?? f.points ?? 0,
          visibility: f.visibility ?? "public",
          linkedValueId: f.cultureValueId ?? f.linkedValueId ?? "",
          linkedValueTitle: f.cultureValue?.name ?? f.linkedValueTitle ?? "",
          createdAt: f.createdAt,
        }));
      } catch {
        return loadMockFeedbacks();
      }
    },
    retry: false,
    staleTime: 30_000,
  });

  // Wallet derived from feedbacks (single source of truth)
  const wallet = useMemo(() => buildWalletFromFeedbacks(feedbacks), [feedbacks]);

  // Add feedback mutation with optimistic cache update
  const addMutation = useMutation({
    mutationFn: async (fb: FeedbackEntry) => {
      if (USE_MOCK) {
        const current = loadMockFeedbacks();
        saveMockFeedbacks([fb, ...current]);
        return fb;
      }
      return apiFetch<FeedbackEntry>("/feedbacks", {
        method: "POST",
        body: JSON.stringify({
          toUserId: fb.toId,
          message: fb.message,
          title: fb.title,
          coins: fb.coins,
          cultureValueId: fb.linkedValueId || undefined,
          type: fb.type?.toUpperCase(),
          visibility: fb.visibility,
        }),
      });
    },
    onMutate: async (newFb) => {
      await queryClient.cancelQueries({ queryKey: feedbackKeys.list() });
      const prev = queryClient.getQueryData<FeedbackEntry[]>(feedbackKeys.list()) ?? [];
      queryClient.setQueryData(feedbackKeys.list(), [newFb, ...prev]);
      return { prev };
    },
    onError: (_err, _fb, context) => {
      if (context?.prev) {
        queryClient.setQueryData(feedbackKeys.list(), context.prev);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: feedbackKeys.list() });
    },
  });

  // Delete feedback mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      if (USE_MOCK) {
        const current = loadMockFeedbacks();
        saveMockFeedbacks(current.filter((f) => f.id !== id));
        return;
      }
      return apiFetch(`/feedbacks/${id}`, { method: "DELETE" });
    },
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: feedbackKeys.list() });
      const prev = queryClient.getQueryData<FeedbackEntry[]>(feedbackKeys.list()) ?? [];
      queryClient.setQueryData(feedbackKeys.list(), prev.filter((f) => f.id !== id));
      return { prev };
    },
    onError: (_err, _id, context) => {
      if (context?.prev) {
        queryClient.setQueryData(feedbackKeys.list(), context.prev);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: feedbackKeys.list() });
    },
  });

  const addFeedback = useCallback(
    (fb: Omit<FeedbackEntry, "id" | "createdAt">) => {
      const entry: FeedbackEntry = {
        ...fb,
        id: `fb-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        createdAt: new Date().toISOString(),
      };
      addMutation.mutate(entry);
      return entry;
    },
    [addMutation]
  );

  const deleteFeedback = useCallback(
    (id: string) => {
      deleteMutation.mutate(id);
    },
    [deleteMutation]
  );

  const getWalletForUser = useCallback(
    (userId: string) => {
      const entries = wallet.filter((w) => w.userId === userId);
      const received = entries.filter((w) => w.type === "received").reduce((s, w) => s + w.coins, 0);
      const sent = entries.filter((w) => w.type === "sent").reduce((s, w) => s + w.coins, 0);
      return { balance: received, totalReceived: received, totalSent: sent, entries };
    },
    [wallet]
  );

  return { feedbacks, wallet, addFeedback, deleteFeedback, getWalletForUser };
}
