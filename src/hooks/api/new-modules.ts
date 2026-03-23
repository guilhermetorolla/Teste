// src/hooks/api/new-modules.ts
//
// Hooks React Query para os novos módulos do backend.
// Estes hooks seguem o mesmo padrão do index.ts existente:
//   - Tentam chamar a API real
//   - Em caso de falha, retornam dados mock para desenvolvimento
//
// NOTA: O visual do front-end NÃO é alterado. Estes hooks são
// pontos de integração estrutural para quando as páginas forem
// conectadas aos novos endpoints.

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";

// ═══════════════════════════════════════════════════════════════════════════════
// TIPOS
// ═══════════════════════════════════════════════════════════════════════════════

export interface MuralEvent {
  id: string;
  type: "FEEDBACK_APPROVED" | "ACHIEVEMENT" | "ANNOUNCEMENT" | "CUSTOM";
  feedbackId: string | null;
  title: string;
  message: string;
  imageUrl: string | null;
  authorName: string | null;
  recipientName: string | null;
  highlight: boolean;
  active: boolean;
  expiresAt: string | null;
  createdAt: string;
}

export interface Prize {
  id: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  cost: number;
  stock: number;
  active: boolean;
}

export interface PrizeRedemption {
  id: string;
  prizeId: string;
  cost: number;
  status: "PENDING" | "CONFIRMED" | "CANCELLED";
  createdAt: string;
  prize?: Prize;
}

export interface WalletBalance {
  userId: string;
  balance: number;
}

export interface WalletTransaction {
  id: string;
  userId: string;
  feedbackId: string | null;
  points: number;
  type: "CREDIT" | "DEBIT";
  createdAt: string;
}

export interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

// ═══════════════════════════════════════════════════════════════════════════════
// MOCK DATA
// ═══════════════════════════════════════════════════════════════════════════════

const mockMuralEvents: MuralEvent[] = [
  {
    id: "me1", type: "FEEDBACK_APPROVED", feedbackId: "f1",
    title: "Reconhecimento aprovado!",
    message: "Carlos foi reconhecido por Colaboração pela equipe.",
    imageUrl: null, authorName: "Juliana Mendes", recipientName: "Carlos Eduardo Silva",
    highlight: true, active: true, expiresAt: null, createdAt: "2025-03-15T10:00:00Z",
  },
  {
    id: "me2", type: "ANNOUNCEMENT", feedbackId: null,
    title: "Bem-vindos ao Reconhece!",
    message: "A plataforma de reconhecimento da empresa está no ar.",
    imageUrl: null, authorName: null, recipientName: null,
    highlight: false, active: true, expiresAt: null, createdAt: "2025-03-10T08:00:00Z",
  },
];

const mockPrizes: Prize[] = [
  { id: "pr1", name: "Day Off", description: "Um dia de folga", imageUrl: null, cost: 200, stock: 5, active: true },
  { id: "pr2", name: "Vale Presente R$50", description: "Vale presente", imageUrl: null, cost: 100, stock: 10, active: true },
  { id: "pr3", name: "Almoço com a Diretoria", description: "Almoço especial", imageUrl: null, cost: 300, stock: 3, active: true },
  { id: "pr4", name: "Curso Online", description: "Curso de sua escolha", imageUrl: null, cost: 150, stock: 8, active: true },
];

const mockNotifications: Notification[] = [
  { id: "n1", type: "FEEDBACK_RECEIVED", title: "Novo reconhecimento!", message: "Você recebeu um reconhecimento de Juliana.", read: false, createdAt: "2025-03-16T10:00:00Z" },
  { id: "n2", type: "ANNOUNCEMENT", title: "Novos prêmios disponíveis", message: "Confira os novos prêmios na loja.", read: true, createdAt: "2025-03-15T08:00:00Z" },
];

// ═══════════════════════════════════════════════════════════════════════════════
// QUERY KEYS
// ═══════════════════════════════════════════════════════════════════════════════

export const muralKeys = {
  all: ["mural"] as const,
  active: () => [...muralKeys.all, "active"] as const,
};

export const prizeKeys = {
  all: ["prizes"] as const,
  list: () => [...prizeKeys.all, "list"] as const,
  redemptions: () => [...prizeKeys.all, "redemptions"] as const,
};

export const walletKeys = {
  balance: ["wallet", "balance"] as const,
  history: ["wallet", "history"] as const,
};

export const notificationKeys = {
  all: ["notifications"] as const,
  unreadCount: ["notifications", "unread-count"] as const,
};

// ═══════════════════════════════════════════════════════════════════════════════
// HOOKS — MURAL
// ═══════════════════════════════════════════════════════════════════════════════

export function useMuralActive() {
  return useQuery({
    queryKey: muralKeys.active(),
    queryFn: async (): Promise<MuralEvent[]> => {
      try {
        return await apiFetch<MuralEvent[]>("/mural/active");
      } catch {
        return mockMuralEvents;
      }
    },
    retry: false,
  });
}

// ═══════════════════════════════════════════════════════════════════════════════
// HOOKS — PRIZES
// ═══════════════════════════════════════════════════════════════════════════════

export function usePrizes() {
  return useQuery({
    queryKey: prizeKeys.list(),
    queryFn: async (): Promise<Prize[]> => {
      try {
        return await apiFetch<Prize[]>("/prizes?active=true");
      } catch {
        return mockPrizes;
      }
    },
    retry: false,
  });
}

export function useMyRedemptions() {
  return useQuery({
    queryKey: prizeKeys.redemptions(),
    queryFn: async (): Promise<PrizeRedemption[]> => {
      try {
        return await apiFetch<PrizeRedemption[]>("/prizes/redemptions/me");
      } catch {
        return [];
      }
    },
    retry: false,
  });
}

export function useRedeemPrize() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (prizeId: string) => {
      return apiFetch<PrizeRedemption>(`/prizes/${prizeId}/redeem`, { method: "POST" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: prizeKeys.all });
      queryClient.invalidateQueries({ queryKey: walletKeys.balance });
      queryClient.invalidateQueries({ queryKey: walletKeys.history });
    },
  });
}

// ═══════════════════════════════════════════════════════════════════════════════
// HOOKS — WALLET
// ═══════════════════════════════════════════════════════════════════════════════

export function useWalletBalance() {
  return useQuery({
    queryKey: walletKeys.balance,
    queryFn: async (): Promise<WalletBalance> => {
      try {
        return await apiFetch<WalletBalance>("/wallet/balance");
      } catch {
        return { userId: "", balance: 0 };
      }
    },
    retry: false,
  });
}

export function useWalletHistory() {
  return useQuery({
    queryKey: walletKeys.history,
    queryFn: async (): Promise<WalletTransaction[]> => {
      try {
        return await apiFetch<WalletTransaction[]>("/wallet/history");
      } catch {
        return [];
      }
    },
    retry: false,
  });
}

// ═══════════════════════════════════════════════════════════════════════════════
// HOOKS — NOTIFICATIONS
// ═══════════════════════════════════════════════════════════════════════════════

export function useNotifications(onlyUnread = false) {
  return useQuery({
    queryKey: notificationKeys.all,
    queryFn: async (): Promise<Notification[]> => {
      try {
        const qs = onlyUnread ? "?unread=true" : "";
        return await apiFetch<Notification[]>(`/notifications${qs}`);
      } catch {
        return mockNotifications;
      }
    },
    retry: false,
  });
}

export function useUnreadNotificationCount() {
  return useQuery({
    queryKey: notificationKeys.unreadCount,
    queryFn: async (): Promise<number> => {
      try {
        const result = await apiFetch<{ unreadCount: number }>("/notifications/unread-count");
        return result.unreadCount;
      } catch {
        return 0;
      }
    },
    retry: false,
    refetchInterval: 30000, // Polling a cada 30s
  });
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      return apiFetch(`/notifications/${id}/read`, { method: "PATCH" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all });
      queryClient.invalidateQueries({ queryKey: notificationKeys.unreadCount });
    },
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      return apiFetch("/notifications/read-all", { method: "PATCH" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all });
      queryClient.invalidateQueries({ queryKey: notificationKeys.unreadCount });
    },
  });
}
