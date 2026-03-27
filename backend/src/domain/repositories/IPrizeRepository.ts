// src/domain/repositories/IPrizeRepository.ts

import type { Prize, CreatePrizeInput, UpdatePrizeInput, PrizeRedemption, CreatePrizeRedemptionInput } from "../entities/Prize";

export interface IPrizeRepository {
  findById(id: string): Promise<Prize | null>;
  findAll(onlyActive?: boolean): Promise<Prize[]>;
  create(input: CreatePrizeInput): Promise<Prize>;
  update(id: string, input: UpdatePrizeInput): Promise<Prize>;
  delete(id: string): Promise<void>;

  // Redemptions
  findRedemptionById(id: string): Promise<PrizeRedemption | null>;
  findRedemptionsByUser(userId: string): Promise<PrizeRedemption[]>;
  createRedemption(input: CreatePrizeRedemptionInput): Promise<PrizeRedemption>;
  updateRedemptionStatus(id: string, status: string): Promise<PrizeRedemption>;
  decrementStock(prizeId: string): Promise<void>;
}
