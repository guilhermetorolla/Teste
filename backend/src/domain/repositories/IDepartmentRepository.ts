// src/domain/repositories/IDepartmentRepository.ts
import type { Department, CreateDepartmentInput, UpdateDepartmentInput } from "../entities/Department";

export interface IDepartmentRepository {
  findById(id: string): Promise<Department | null>;
  findAll(): Promise<Department[]>;
  create(input: CreateDepartmentInput): Promise<Department>;
  update(id: string, input: UpdateDepartmentInput): Promise<Department>;
}
