// src/domain/entities/Prize.ts

export interface Prize {
  id: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  cost: number;
  stock: number;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type CreatePrizeInput = Omit<Prize, "id" | "createdAt" | "updatedAt">;
export type UpdatePrizeInput = Partial<CreatePrizeInput>;

export type PrizeRedemptionStatus = "PENDING" | "CONFIRMED" | "CANCELLED";

export interface PrizeRedemption {
  id: string;
  userId: string;
  prizeId: string;
  cost: number;
  status: PrizeRedemptionStatus;
  createdAt: Date;
  updatedAt: Date;
}

export type CreatePrizeRedemptionInput = Omit<PrizeRedemption, "id" | "createdAt" | "updatedAt">;
