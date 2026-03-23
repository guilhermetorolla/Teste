// src/application/use-cases/prizes/PrizeUseCases.ts

import type { IPrizeRepository } from "@domain/repositories/IPrizeRepository";
import type { IPointTransactionRepository } from "@domain/repositories/IPointTransactionRepository";
import type { CreatePrizeInput, UpdatePrizeInput } from "@domain/entities/Prize";
import { NotFoundError, ValidationError } from "@shared/errors/AppError";

// ─── List Prizes ──────────────────────────────────────────────────────────────

export class ListPrizesUseCase {
  constructor(private prizeRepo: IPrizeRepository) {}

  async execute(onlyActive = false) {
    return this.prizeRepo.findAll(onlyActive);
  }
}

// ─── Get Prize By ID ──────────────────────────────────────────────────────────

export class GetPrizeByIdUseCase {
  constructor(private prizeRepo: IPrizeRepository) {}

  async execute(id: string) {
    const prize = await this.prizeRepo.findById(id);
    if (!prize) throw new NotFoundError("Prêmio");
    return prize;
  }
}

// ─── Create Prize ─────────────────────────────────────────────────────────────

export class CreatePrizeUseCase {
  constructor(private prizeRepo: IPrizeRepository) {}

  async execute(input: CreatePrizeInput) {
    return this.prizeRepo.create(input);
  }
}

// ─── Update Prize ─────────────────────────────────────────────────────────────

export class UpdatePrizeUseCase {
  constructor(private prizeRepo: IPrizeRepository) {}

  async execute(id: string, input: UpdatePrizeInput) {
    const existing = await this.prizeRepo.findById(id);
    if (!existing) throw new NotFoundError("Prêmio");
    return this.prizeRepo.update(id, input);
  }
}

// ─── Delete Prize ─────────────────────────────────────────────────────────────

export class DeletePrizeUseCase {
  constructor(private prizeRepo: IPrizeRepository) {}

  async execute(id: string) {
    const existing = await this.prizeRepo.findById(id);
    if (!existing) throw new NotFoundError("Prêmio");
    await this.prizeRepo.delete(id);
  }
}

// ─── Redeem Prize ─────────────────────────────────────────────────────────────

export class RedeemPrizeUseCase {
  constructor(
    private prizeRepo: IPrizeRepository,
    private pointRepo: IPointTransactionRepository
  ) {}

  async execute(userId: string, prizeId: string) {
    const prize = await this.prizeRepo.findById(prizeId);
    if (!prize) throw new NotFoundError("Prêmio");
    if (!prize.active) throw new ValidationError("Prêmio não está disponível.");
    if (prize.stock <= 0) throw new ValidationError("Prêmio esgotado.");

    // Verificar saldo do user
    const balance = await this.pointRepo.getTotalPointsByUser(userId);
    if (balance < prize.cost) {
      throw new ValidationError(`Saldo insuficiente. Você tem ${balance} coins, mas o prêmio custa ${prize.cost}.`);
    }

    // Criar redemption
    const redemption = await this.prizeRepo.createRedemption({
      userId,
      prizeId,
      cost: prize.cost,
      status: "PENDING",
    });

    // Debitar pontos
    await this.pointRepo.create({
      userId,
      feedbackId: null as any,
      points: prize.cost,
      type: "DEBIT",
    });

    // Decrementar estoque
    await this.prizeRepo.decrementStock(prizeId);

    return redemption;
  }
}

// ─── List User Redemptions ────────────────────────────────────────────────────

export class ListUserRedemptionsUseCase {
  constructor(private prizeRepo: IPrizeRepository) {}

  async execute(userId: string) {
    return this.prizeRepo.findRedemptionsByUser(userId);
  }
}
