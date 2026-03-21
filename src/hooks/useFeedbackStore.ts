import { useState, useCallback, useEffect } from "react";
import type { FeedbackEntry, WalletEntry } from "@/data/feedbackTypes";

const FEEDBACKS_KEY = "reconhece:feedbacks";
const WALLET_KEY = "reconhece:wallet";

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function save<T>(key: string, data: T) {
  localStorage.setItem(key, JSON.stringify(data));
}

const seedFeedbacks: FeedbackEntry[] = [
  {
    id: "fb-seed-1", fromId: "mock-2", fromName: "Carlos Eduardo Lima",
    fromAvatar: "https://api.dicebear.com/8.x/avataaars/svg?seed=CarlosEduardo",
    fromDepartment: "Tecnologia",
    toId: "mock-1", toName: "Ana Beatriz Costa",
    toAvatar: "https://api.dicebear.com/8.x/avataaars/svg?seed=AnaBeatriz",
    toDepartment: "Recursos Humanos",
    type: "reconhecimento", title: "Integração exemplar",
    message: "Excelente trabalho na integração dos novos colaboradores! Todos se sentiram acolhidos desde o primeiro dia.",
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
    message: "O novo design do dashboard ficou incrível, parabéns pelo cuidado com os detalhes!",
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
    message: "Entrega do projeto antes do prazo com qualidade excepcional. Referência para toda a equipe.",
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
    message: "Obrigado pela rapidez na análise do orçamento do novo projeto. Fez toda a diferença para o time.",
    coins: 8, visibility: "public", linkedValueId: "", linkedValueTitle: "Agilidade",
    createdAt: "2025-03-13T16:45:00Z",
  },
];

const seedWallet: WalletEntry[] = seedFeedbacks.flatMap((fb) => [
  { id: `w-r-${fb.id}`, userId: fb.toId, feedbackId: fb.id, coins: fb.coins, type: "received" as const, fromName: fb.fromName, createdAt: fb.createdAt },
  { id: `w-s-${fb.id}`, userId: fb.fromId, feedbackId: fb.id, coins: fb.coins, type: "sent" as const, toName: fb.toName, createdAt: fb.createdAt },
]);

export function useFeedbackStore() {
  const [feedbacks, setFeedbacks] = useState<FeedbackEntry[]>(() => load(FEEDBACKS_KEY, seedFeedbacks));
  const [wallet, setWallet] = useState<WalletEntry[]>(() => load(WALLET_KEY, seedWallet));

  useEffect(() => save(FEEDBACKS_KEY, feedbacks), [feedbacks]);
  useEffect(() => save(WALLET_KEY, wallet), [wallet]);

  const addFeedback = useCallback((fb: Omit<FeedbackEntry, "id" | "createdAt">) => {
    const id = `fb-${Date.now()}`;
    const createdAt = new Date().toISOString();
    const entry: FeedbackEntry = { ...fb, id, createdAt };
    setFeedbacks((prev) => [entry, ...prev]);
    setWallet((prev) => [
      { id: `w-r-${id}`, userId: fb.toId, feedbackId: id, coins: fb.coins, type: "received", fromName: fb.fromName, createdAt },
      { id: `w-s-${id}`, userId: fb.fromId, feedbackId: id, coins: fb.coins, type: "sent", toName: fb.toName, createdAt },
      ...prev,
    ]);
    return entry;
  }, []);

  const deleteFeedback = useCallback((id: string) => {
    setFeedbacks((prev) => prev.filter((f) => f.id !== id));
    setWallet((prev) => prev.filter((w) => w.feedbackId !== id));
  }, []);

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
