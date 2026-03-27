import type { ICultureValueRepository } from "@domain/repositories/ICultureValueRepository";
import type { CultureValue, CreateCultureValueInput } from "@domain/entities/CultureValue";
import { prisma } from "./client";

export class PrismaCultureValueRepository implements ICultureValueRepository {
  async findById(id: string): Promise<CultureValue | null> {
    return prisma.cultureValue.findUnique({ where: { id } }) as Promise<CultureValue | null>;
  }

  async findAll(onlyActive = false): Promise<CultureValue[]> {
    return prisma.cultureValue.findMany({
      where: onlyActive ? { active: true } : undefined,
      orderBy: { name: "asc" },
    }) as Promise<CultureValue[]>;
  }

  async create(input: CreateCultureValueInput): Promise<CultureValue> {
    return prisma.cultureValue.create({ data: input }) as Promise<CultureValue>;
  }

  async update(id: string, input: Partial<CreateCultureValueInput>): Promise<CultureValue> {
    return prisma.cultureValue.update({ where: { id }, data: input }) as Promise<CultureValue>;
  }
}
