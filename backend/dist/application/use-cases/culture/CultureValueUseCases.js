"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateCultureValueUseCase = exports.CreateCultureValueUseCase = exports.ListCultureValuesUseCase = void 0;
const AppError_1 = require("../../../shared/errors/AppError");
class ListCultureValuesUseCase {
    repo;
    constructor(repo) {
        this.repo = repo;
    }
    async execute() {
        return this.repo.findAll(true); // só ativos
    }
}
exports.ListCultureValuesUseCase = ListCultureValuesUseCase;
class CreateCultureValueUseCase {
    repo;
    constructor(repo) {
        this.repo = repo;
    }
    async execute(input) {
        return this.repo.create({
            name: input.name,
            description: input.description,
            icon: input.icon ?? "Star",
            color: input.color ?? "222 73% 33%",
            active: true,
        });
    }
}
exports.CreateCultureValueUseCase = CreateCultureValueUseCase;
class UpdateCultureValueUseCase {
    repo;
    constructor(repo) {
        this.repo = repo;
    }
    async execute(id, input) {
        const value = await this.repo.findById(id);
        if (!value)
            throw new AppError_1.NotFoundError("Valor cultural");
        return this.repo.update(id, input);
    }
}
exports.UpdateCultureValueUseCase = UpdateCultureValueUseCase;
