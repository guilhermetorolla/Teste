// src/infra/database/prisma/PrismaPrizeRepository.ts

import type { IPrizeRepository } from "@domain/repositories/IPrizeRepository";
import type { Prize, CreatePrizeInput, UpdatePrizeInput, PrizeRedemption, CreatePrizeRedemptionInput } from "@domain/entities/Prize";
import { prisma } from "./client";

export class PrismaPrizeRepository implements IPrizeRepository {
  async findById(id: string): Promise<Prize | null> {
    return prisma.prize.findUnique({ where: { id } }) as Promise<Prize | null>;
  }

  async findAll(onlyActive = false): Promise<Prize[]> {
    const where = onlyActive ? { active: true } : {};
    return prisma.prize.findMany({
      where,
      orderBy: { createdAt: "desc" },
    }) as Promise<Prize[]>;
  }

  async create(input: CreatePrizeInput): Promise<Prize> {
    return prisma.prize.create({ data: input }) as Promise<Prize>;
  }

  async update(id: string, input: UpdatePrizeInput): Promise<Prize> {
    return prisma.prize.update({ where: { id }, data: input }) as Promise<Prize>;
  }

  async delete(id: string): Promise<void> {
    await prisma.prize.update({ where: { id }, data: { active: false } });
  }

  // ── Redemptions ──────────────────────────────────────────────────────────

  async findRedemptionById(id: string): Promise<PrizeRedemption | null> {
    return prisma.prizeRedemption.findUnique({ where: { id } }) as Promise<PrizeRedemption | null>;
  }

  async findRedemptionsByUser(userId: string): Promise<PrizeRedemption[]> {
    return prisma.prizeRedemption.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      include: { prize: true },
    }) as unknown as Promise<PrizeRedemption[]>;
  }

  async createRedemption(input: CreatePrizeRedemptionInput): Promise<PrizeRedemption> {
    return prisma.prizeRedemption.create({ data: input as any }) as Promise<PrizeRedemption>;
  }

  async updateRedemptionStatus(id: string, status: string): Promise<PrizeRedemption> {
    return prisma.prizeRedemption.update({
      where: { id },
      data: { status: status as any },
    }) as Promise<PrizeRedemption>;
  }

  async decrementStock(prizeId: string): Promise<void> {
    await prisma.prize.update({
      where: { id: prizeId },
      data: { stock: { decrement: 1 } },
    });
  }
}
