"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrismaCultureValueRepository = void 0;
const client_1 = require("./client");
class PrismaCultureValueRepository {
    async findById(id) {
        return client_1.prisma.cultureValue.findUnique({ where: { id } });
    }
    async findAll(onlyActive = false) {
        return client_1.prisma.cultureValue.findMany({
            where: onlyActive ? { active: true } : undefined,
            orderBy: { name: "asc" },
        });
    }
    async create(input) {
        return client_1.prisma.cultureValue.create({ data: input });
    }
    async update(id, input) {
        return client_1.prisma.cultureValue.update({ where: { id }, data: input });
    }
}
exports.PrismaCultureValueRepository = PrismaCultureValueRepository;
