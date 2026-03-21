export type ModerationStatus = "approved" | "blocked" | "review" | "rejected";

export type ViolationCategory =
  | "offensive_language"
  | "harassment"
  | "threat"
  | "discrimination"
  | "sexual_content"
  | "humiliation"
  | "aggressive_tone"
  | "sensitive_exposure"
  | "toxic_behavior"
  | "other";

export type SeverityLevel = "low" | "medium" | "high" | "critical";

export const VIOLATION_LABELS: Record<ViolationCategory, string> = {
  offensive_language: "Linguagem ofensiva",
  harassment: "Assédio",
  threat: "Ameaça",
  discrimination: "Discriminação",
  sexual_content: "Conteúdo sexual",
  humiliation: "Humilhação",
  aggressive_tone: "Tom agressivo",
  sensitive_exposure: "Exposição sensível",
  toxic_behavior: "Comportamento tóxico",
  other: "Outro",
};

export const STATUS_LABELS: Record<ModerationStatus, string> = {
  approved: "Aprovado automaticamente",
  blocked: "Bloqueado automaticamente",
  review: "Em revisão",
  rejected: "Rejeitado",
};

export const STATUS_COLORS: Record<ModerationStatus, string> = {
  approved: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  blocked: "bg-destructive/10 text-destructive",
  review: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  rejected: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
};

export interface ModerationResult {
  status: ModerationStatus;
  violations: ViolationCategory[];
  severity: SeverityLevel;
  reason: string;
  confidence: number; // 0-1
}

export interface ModerationEntry {
  id: string;
  contentType: "feedback" | "message" | "recognition";
  contentId: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  recipientId?: string;
  recipientName?: string;
  contentPreview: string;
  fullContent: string;
  status: ModerationStatus;
  violations: ViolationCategory[];
  severity: SeverityLevel;
  reason: string;
  confidence: number;
  analyzedAt: string;
  resolvedAt?: string;
  resolvedBy?: string;
}
