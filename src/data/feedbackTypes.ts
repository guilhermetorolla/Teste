export const FEEDBACK_TYPES = [
  { value: "reconhecimento", label: "Reconhecimento", icon: "🏆", color: "hsl(var(--gold))" },
  { value: "agradecimento", label: "Agradecimento", icon: "🙏", color: "hsl(var(--emerald))" },
  { value: "colaboracao", label: "Colaboração", icon: "🤝", color: "hsl(var(--primary))" },
  { value: "ajuda", label: "Ajuda", icon: "💪", color: "hsl(var(--accent))" },
  { value: "parceria", label: "Parceria", icon: "🔗", color: "hsl(var(--celebration))" },
  { value: "superacao", label: "Superação", icon: "🚀", color: "hsl(var(--rank-3))" },
  { value: "destaque", label: "Destaque", icon: "⭐", color: "hsl(var(--gold))" },
  { value: "outro", label: "Outro", icon: "💬", color: "hsl(var(--muted-foreground))" },
] as const;

export type FeedbackType = (typeof FEEDBACK_TYPES)[number]["value"];

export interface FeedbackEntry {
  id: string;
  fromId: string;
  fromName: string;
  fromAvatar: string;
  fromDepartment: string;
  toId: string;
  toName: string;
  toAvatar: string;
  toDepartment: string;
  type: FeedbackType;
  title: string;
  message: string;
  coins: number;
  visibility: "public" | "private";
  linkedValueId: string;
  linkedValueTitle: string;
  createdAt: string;
}

export interface WalletEntry {
  id: string;
  userId: string;
  feedbackId: string;
  coins: number;
  type: "received" | "sent";
  fromName?: string;
  toName?: string;
  createdAt: string;
}
