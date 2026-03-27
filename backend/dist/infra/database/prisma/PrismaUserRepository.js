"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrismaUserRepository = void 0;
const client_1 = require("./client");
class PrismaUserRepository {
    async findById(id) {
        return client_1.prisma.user.findUnique({ where: { id } });
    }
    async findByEmail(email) {
        return client_1.prisma.user.findUnique({ where: { email } });
    }
    async findAll(filters = {}, pagination = {}) {
        const { page = 1, limit = 20 } = pagination;
        const skip = (page - 1) * limit;
        const where = {
            ...(filters.active !== undefined && { active: filters.active }),
            ...(filters.role && { role: filters.role }),
            ...(filters.departmentId && { departmentId: filters.departmentId }),
            ...(filters.search && {
                OR: [
                    { name: { contains: filters.search, mode: "insensitive" } },
                    { email: { contains: filters.search, mode: "insensitive" } },
                ],
            }),
        };
        const [data, total] = await Promise.all([
            client_1.prisma.user.findMany({ where, skip, take: limit, orderBy: { name: "asc" } }),
            client_1.prisma.user.count({ where }),
        ]);
        return { data: data, total };
    }
    async create(input) {
        return client_1.prisma.user.create({ data: input });
    }
    async update(id, input) {
        return client_1.prisma.user.update({ where: { id }, data: input });
    }
    async updatePassword(id, passwordHash) {
        await client_1.prisma.user.update({ where: { id }, data: { passwordHash } });
    }
    async setActive(id, active) {
        await client_1.prisma.user.update({ where: { id }, data: { active } });
    }
    async delete(id) {
        await client_1.prisma.user.delete({ where: { id } });
    }
}
exports.PrismaUserRepository = PrismaUserRepository;
