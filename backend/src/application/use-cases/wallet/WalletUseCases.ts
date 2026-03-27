// src/application/use-cases/wallet/WalletUseCases.ts

import type { IPointTransactionRepository } from "@domain/repositories/IPointTransactionRepository";

// ─── Get Wallet Balance ───────────────────────────────────────────────────────

export class GetWalletBalanceUseCase {
  constructor(private pointRepo: IPointTransactionRepository) {}

  async execute(userId: string) {
    const balance = await this.pointRepo.getTotalPointsByUser(userId);
    return { userId, balance };
  }
}

// ─── Get Wallet History ───────────────────────────────────────────────────────

export class GetWalletHistoryUseCase {
  constructor(private pointRepo: IPointTransactionRepository) {}

  async execute(userId: string) {
    const transactions = await this.pointRepo.findByUserId(userId);
    return transactions;
  }
}
