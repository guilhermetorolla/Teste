"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrismaDepartmentRepository = void 0;
const client_1 = require("./client");
class PrismaDepartmentRepository {
    async findById(id) {
        return client_1.prisma.department.findUnique({ where: { id } });
    }
    async findAll() {
        return client_1.prisma.department.findMany({ orderBy: { name: "asc" } });
    }
    async create(input) {
        return client_1.prisma.department.create({ data: input });
    }
    async update(id, input) {
        return client_1.prisma.department.update({ where: { id }, data: input });
    }
}
exports.PrismaDepartmentRepository = PrismaDepartmentRepository;
