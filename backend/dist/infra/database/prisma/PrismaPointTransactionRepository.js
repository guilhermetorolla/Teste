"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrismaPointTransactionRepository = void 0;
const client_1 = require("./client");
class PrismaPointTransactionRepository {
    async create(input) {
        return client_1.prisma.pointTransaction.create({ data: input });
    }
    async findByUserId(userId) {
        return client_1.prisma.pointTransaction.findMany({
            where: { userId },
            orderBy: { createdAt: "desc" },
        });
    }
    async getTotalPointsByUser(userId) {
        const result = await client_1.prisma.pointTransaction.aggregate({
            where: { userId, type: "CREDIT" },
            _sum: { points: true },
        });
        return result._sum.points ?? 0;
    }
    async getRanking(limit = 50) {
        const result = await client_1.prisma.pointTransaction.groupBy({
            by: ["userId"],
            where: { type: "CREDIT" },
            _sum: { points: true },
            orderBy: { _sum: { points: "desc" } },
            take: limit,
        });
        const userIds = result.map((r) => r.userId);
        const users = await client_1.prisma.user.findMany({
            where: { id: { in: userIds }, active: true },
            include: { department: { select: { id: true, name: true } } },
        });
        const userMap = new Map(users.map((u) => [u.id, u]));
        return result
            .filter((r) => userMap.has(r.userId))
            .map((r) => {
            const user = userMap.get(r.userId);
            return {
                userId: user.id,
                name: user.name,
                avatarUrl: user.avatarUrl,
                departmentId: user.departmentId,
                departmentName: user.department?.name ?? null,
                totalPoints: r._sum.points ?? 0,
            };
        });
    }
}
exports.PrismaPointTransactionRepository = PrismaPointTransactionRepository;
