"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateDepartmentUseCase = exports.CreateDepartmentUseCase = exports.ListDepartmentsUseCase = void 0;
const AppError_1 = require("../../../shared/errors/AppError");
class ListDepartmentsUseCase {
    deptRepo;
    constructor(deptRepo) {
        this.deptRepo = deptRepo;
    }
    async execute() {
        return this.deptRepo.findAll();
    }
}
exports.ListDepartmentsUseCase = ListDepartmentsUseCase;
class CreateDepartmentUseCase {
    deptRepo;
    constructor(deptRepo) {
        this.deptRepo = deptRepo;
    }
    async execute(input) {
        return this.deptRepo.create({ name: input.name, description: input.description ?? null });
    }
}
exports.CreateDepartmentUseCase = CreateDepartmentUseCase;
class UpdateDepartmentUseCase {
    deptRepo;
    constructor(deptRepo) {
        this.deptRepo = deptRepo;
    }
    async execute(id, input) {
        const dept = await this.deptRepo.findById(id);
        if (!dept)
            throw new AppError_1.NotFoundError("Departamento");
        return this.deptRepo.update(id, input);
    }
}
exports.UpdateDepartmentUseCase = UpdateDepartmentUseCase;
