import type { IDepartmentRepository } from "@domain/repositories/IDepartmentRepository";
import { NotFoundError } from "@shared/errors/AppError";

export class ListDepartmentsUseCase {
  constructor(private deptRepo: IDepartmentRepository) {}
  async execute() {
    return this.deptRepo.findAll();
  }
}

export class CreateDepartmentUseCase {
  constructor(private deptRepo: IDepartmentRepository) {}
  async execute(input: { name: string; description?: string }) {
    return this.deptRepo.create({ name: input.name, description: input.description ?? null });
  }
}

export class UpdateDepartmentUseCase {
  constructor(private deptRepo: IDepartmentRepository) {}
  async execute(id: string, input: { name?: string; description?: string }) {
    const dept = await this.deptRepo.findById(id);
    if (!dept) throw new NotFoundError("Departamento");
    return this.deptRepo.update(id, input);
  }
}
