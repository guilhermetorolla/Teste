// src/domain/repositories/IMuralEventRepository.ts

import type { MuralEvent, CreateMuralEventInput, UpdateMuralEventInput } from "../entities/MuralEvent";

export interface MuralEventFilters {
  type?: string;
  active?: boolean;
  highlight?: boolean;
}

export interface IMuralEventRepository {
  findById(id: string): Promise<MuralEvent | null>;
  findAll(filters?: MuralEventFilters): Promise<MuralEvent[]>;
  findActive(): Promise<MuralEvent[]>;
  create(input: CreateMuralEventInput): Promise<MuralEvent>;
  update(id: string, input: UpdateMuralEventInput): Promise<MuralEvent>;
  delete(id: string): Promise<void>;
}
