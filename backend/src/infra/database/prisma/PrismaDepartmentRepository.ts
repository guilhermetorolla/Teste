import type { IDepartmentRepository } from "@domain/repositories/IDepartmentRepository";
import type { Department, CreateDepartmentInput, UpdateDepartmentInput } from "@domain/entities/Department";
import { prisma } from "./client";

export class PrismaDepartmentRepository implements IDepartmentRepository {
  async findById(id: string): Promise<Department | null> {
    return prisma.department.findUnique({ where: { id } }) as Promise<Department | null>;
  }

  async findAll(): Promise<Department[]> {
    return prisma.department.findMany({ orderBy: { name: "asc" } }) as Promise<Department[]>;
  }

  async create(input: CreateDepartmentInput): Promise<Department> {
    return prisma.department.create({ data: input }) as Promise<Department>;
  }

  async update(id: string, input: UpdateDepartmentInput): Promise<Department> {
    return prisma.department.update({ where: { id }, data: input }) as Promise<Department>;
  }
}
