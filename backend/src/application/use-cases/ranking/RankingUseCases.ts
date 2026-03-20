import type { IPointTransactionRepository } from "@domain/repositories/IPointTransactionRepository";
import type { IUserRepository } from "@domain/repositories/IUserRepository";
import type { IFeedbackRepository } from "@domain/repositories/IFeedbackRepository";

// ─── Get Ranking ──────────────────────────────────────────────────────────────

export class GetRankingUseCase {
  constructor(private pointRepo: IPointTransactionRepository) {}

  async execute(limit = 50) {
    const entries = await this.pointRepo.getRanking(limit);
    return entries.map((e, i) => ({
      rank: i + 1,
      userId: e.userId,
      name: e.name,
      avatarUrl: e.avatarUrl,
      departmentId: e.departmentId,
      departmentName: e.departmentName,
      totalPoints: e.totalPoints,
    }));
  }
}

// ─── Get Dashboard Overview ───────────────────────────────────────────────────

export class GetDashboardOverviewUseCase {
  constructor(
    private userRepo: IUserRepository,
    private feedbackRepo: IFeedbackRepository,
    private pointRepo: IPointTransactionRepository
  ) {}

  async execute() {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [
      { total: totalUsers },
      { total: totalFeedbacks },
      { data: allFeedbacks },
      ranking,
    ] = await Promise.all([
      this.userRepo.findAll({ active: true }),
      this.feedbackRepo.findAll({ status: "APPROVED" }),
      this.feedbackRepo.findAll({ status: "APPROVED" }, { limit: 1000 }),
      this.pointRepo.getRanking(1),
    ]);

    const totalCoins = allFeedbacks.reduce((sum, f) => sum + f.coins, 0);

    const thisMonthFeedbacks = allFeedbacks.filter(
      (f) => new Date(f.createdAt) >= startOfMonth
    );
    const coinsThisMonth = thisMonthFeedbacks.reduce((sum, f) => sum + f.coins, 0);

    // Valor cultural mais usado
    const valueCounts: Record<string, { name: string; count: number }> = {};
    for (const f of allFeedbacks) {
      const key = f.cultureValue.id;
      if (!valueCounts[key]) valueCounts[key] = { name: f.cultureValue.name, count: 0 };
      valueCounts[key].count++;
    }
    const topValue = Object.values(valueCounts).sort((a, b) => b.count - a.count)[0]?.name ?? "—";

    return {
      totalCoins,
      totalFeedbacks,
      activeEmployees: totalUsers,
      topValue,
      coinsThisMonth,
      feedbacksThisMonth: thisMonthFeedbacks.length,
    };
  }
}
