export interface Prize {
  id: string;
  name: string;
  description: string;
  requiredCoins: number;
  category: string;
  status: "active" | "inactive";
  imageUrl: string;
  note: string;
  order: number;
}

export type EligibilityStatus = "not_reached" | "eligible" | "exceeded";

export const PRIZE_CATEGORIES = [
  "Experiência",
  "Produto",
  "Benefício",
  "Reconhecimento",
  "Treinamento",
  "Outro",
] as const;
