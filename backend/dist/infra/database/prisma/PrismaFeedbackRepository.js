"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrismaFeedbackRepository = void 0;
const client_1 = require("./client");
const withRelations = {
    sender: { select: { id: true, name: true, avatarUrl: true } },
    receiver: { select: { id: true, name: true, avatarUrl: true, departmentId: true } },
    cultureValue: { select: { id: true, name: true } },
    department: { select: { id: true, name: true } },
};
class PrismaFeedbackRepository {
    async findById(id) {
        return client_1.prisma.feedback.findUnique({
            where: { id },
            include: withRelations,
        });
    }
    async findAll(filters = {}, pagination = {}) {
        const { page = 1, limit = 20 } = pagination;
        const skip = (page - 1) * limit;
        const where = {
            ...(filters.status && { status: filters.status }),
            ...(filters.senderId && { senderId: filters.senderId }),
            ...(filters.receiverId && { receiverId: filters.receiverId }),
            ...(filters.departmentId && { departmentId: filters.departmentId }),
        };
        const [data, total] = await Promise.all([
            client_1.prisma.feedback.findMany({
                where,
                include: withRelations,
                skip,
                take: limit,
                orderBy: { createdAt: "desc" },
            }),
            client_1.prisma.feedback.count({ where }),
        ]);
        return { data: data, total };
    }
    async create(input) {
        return client_1.prisma.feedback.create({ data: input });
    }
    async approve(id, approvedById, notes) {
        return client_1.prisma.feedback.update({
            where: { id },
            data: {
                status: "APPROVED",
                approvedById,
                approvedAt: new Date(),
                ...(notes && { rejectionReason: notes }),
            },
        });
    }
    async reject(id, reason) {
        return client_1.prisma.feedback.update({
            where: { id },
            data: { status: "REJECTED", rejectionReason: reason },
        });
    }
}
exports.PrismaFeedbackRepository = PrismaFeedbackRepository;
