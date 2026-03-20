// src/domain/repositories/ICultureValueRepository.ts
import type { CultureValue, CreateCultureValueInput } from "../entities/CultureValue";

export interface ICultureValueRepository {
  findById(id: string): Promise<CultureValue | null>;
  findAll(onlyActive?: boolean): Promise<CultureValue[]>;
  create(input: CreateCultureValueInput): Promise<CultureValue>;
  update(id: string, input: Partial<CreateCultureValueInput>): Promise<CultureValue>;
}
