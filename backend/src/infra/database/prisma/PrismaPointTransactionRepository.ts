import type {
  IPointTransactionRepository,
  RankingEntry,
} from "@domain/repositories/IPointTransactionRepository";
import type { PointTransaction, CreatePointTransactionInput } from "@domain/entities/PointTransaction";
import { prisma } from "./client";

export class PrismaPointTransactionRepository implements IPointTransactionRepository {
  async create(input: CreatePointTransactionInput): Promise<PointTransaction> {
    return prisma.pointTransaction.create({ data: input }) as Promise<PointTransaction>;
  }

  async findByUserId(userId: string): Promise<PointTransaction[]> {
    return prisma.pointTransaction.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    }) as Promise<PointTransaction[]>;
  }

  async getTotalPointsByUser(userId: string): Promise<number> {
    const result = await prisma.pointTransaction.aggregate({
      where: { userId, type: "CREDIT" },
      _sum: { points: true },
    });
    return result._sum.points ?? 0;
  }

  async getRanking(limit = 50): Promise<RankingEntry[]> {
    const result = await prisma.pointTransaction.groupBy({
      by: ["userId"],
      where: { type: "CREDIT" },
      _sum: { points: true },
      orderBy: { _sum: { points: "desc" } },
      take: limit,
    });

    const userIds = result.map((r) => r.userId);
    const users = await prisma.user.findMany({
      where: { id: { in: userIds }, active: true },
      include: { department: { select: { id: true, name: true } } },
    });

    const userMap = new Map(users.map((u) => [u.id, u]));

    return result
      .filter((r) => userMap.has(r.userId))
      .map((r) => {
        const user = userMap.get(r.userId)!;
        return {
          userId: user.id,
          name: user.name,
          avatarUrl: user.avatarUrl,
          departmentId: user.departmentId,
          departmentName: (user as any).department?.name ?? null,
          totalPoints: r._sum.points ?? 0,
        };
      });
  }
}
