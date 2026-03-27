// src/infra/database/prisma/PrismaMuralEventRepository.ts

import type { IMuralEventRepository, MuralEventFilters } from "@domain/repositories/IMuralEventRepository";
import type { MuralEvent, CreateMuralEventInput, UpdateMuralEventInput } from "@domain/entities/MuralEvent";
import { prisma } from "./client";

export class PrismaMuralEventRepository implements IMuralEventRepository {
  async findById(id: string): Promise<MuralEvent | null> {
    return prisma.muralEvent.findUnique({ where: { id } }) as Promise<MuralEvent | null>;
  }

  async findAll(filters: MuralEventFilters = {}): Promise<MuralEvent[]> {
    const where: Record<string, unknown> = {};
    if (filters.type) where.type = filters.type;
    if (filters.active !== undefined) where.active = filters.active;
    if (filters.highlight !== undefined) where.highlight = filters.highlight;

    return prisma.muralEvent.findMany({
      where,
      orderBy: { createdAt: "desc" },
    }) as Promise<MuralEvent[]>;
  }

  async findActive(): Promise<MuralEvent[]> {
    const now = new Date();
    return prisma.muralEvent.findMany({
      where: {
        active: true,
        OR: [
          { expiresAt: null },
          { expiresAt: { gt: now } },
        ],
      },
      orderBy: [{ highlight: "desc" }, { createdAt: "desc" }],
    }) as Promise<MuralEvent[]>;
  }

  async create(input: CreateMuralEventInput): Promise<MuralEvent> {
    return prisma.muralEvent.create({ data: input as any }) as Promise<MuralEvent>;
  }

  async update(id: string, input: UpdateMuralEventInput): Promise<MuralEvent> {
    return prisma.muralEvent.update({ where: { id }, data: input as any }) as Promise<MuralEvent>;
  }

  async delete(id: string): Promise<void> {
    await prisma.muralEvent.delete({ where: { id } });
  }
}
