// src/application/use-cases/mural/MuralUseCases.ts

import type { IMuralEventRepository } from "@domain/repositories/IMuralEventRepository";
import type { CreateMuralEventInput, UpdateMuralEventInput } from "@domain/entities/MuralEvent";
import { NotFoundError } from "@shared/errors/AppError";

// ─── List Mural Events ───────────────────────────────────────────────────────

export class ListMuralEventsUseCase {
  constructor(private muralRepo: IMuralEventRepository) {}

  async execute(filters?: { type?: string; active?: boolean; highlight?: boolean }) {
    return this.muralRepo.findAll(filters);
  }
}

// ─── List Active Mural Events (for public display / TV) ──────────────────────

export class ListActiveMuralEventsUseCase {
  constructor(private muralRepo: IMuralEventRepository) {}

  async execute() {
    return this.muralRepo.findActive();
  }
}

// ─── Get Mural Event By ID ───────────────────────────────────────────────────

export class GetMuralEventByIdUseCase {
  constructor(private muralRepo: IMuralEventRepository) {}

  async execute(id: string) {
    const event = await this.muralRepo.findById(id);
    if (!event) throw new NotFoundError("Evento do mural");
    return event;
  }
}

// ─── Create Mural Event ──────────────────────────────────────────────────────

export class CreateMuralEventUseCase {
  constructor(private muralRepo: IMuralEventRepository) {}

  async execute(input: CreateMuralEventInput) {
    return this.muralRepo.create(input);
  }
}

// ─── Update Mural Event ──────────────────────────────────────────────────────

export class UpdateMuralEventUseCase {
  constructor(private muralRepo: IMuralEventRepository) {}

  async execute(id: string, input: UpdateMuralEventInput) {
    const existing = await this.muralRepo.findById(id);
    if (!existing) throw new NotFoundError("Evento do mural");
    return this.muralRepo.update(id, input);
  }
}

// ─── Delete Mural Event ──────────────────────────────────────────────────────

export class DeleteMuralEventUseCase {
  constructor(private muralRepo: IMuralEventRepository) {}

  async execute(id: string) {
    const existing = await this.muralRepo.findById(id);
    if (!existing) throw new NotFoundError("Evento do mural");
    await this.muralRepo.delete(id);
  }
}
