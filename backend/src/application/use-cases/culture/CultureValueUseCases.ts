import type { ICultureValueRepository } from "@domain/repositories/ICultureValueRepository";
import { NotFoundError } from "@shared/errors/AppError";

export class ListCultureValuesUseCase {
  constructor(private repo: ICultureValueRepository) {}
  async execute() {
    return this.repo.findAll(true); // só ativos
  }
}

export class CreateCultureValueUseCase {
  constructor(private repo: ICultureValueRepository) {}
  async execute(input: { name: string; description: string; icon?: string; color?: string }) {
    return this.repo.create({
      name: input.name,
      description: input.description,
      icon: input.icon ?? "Star",
      color: input.color ?? "222 73% 33%",
      active: true,
    });
  }
}

export class UpdateCultureValueUseCase {
  constructor(private repo: ICultureValueRepository) {}
  async execute(id: string, input: { name?: string; description?: string; icon?: string; color?: string; active?: boolean }) {
    const value = await this.repo.findById(id);
    if (!value) throw new NotFoundError("Valor cultural");
    return this.repo.update(id, input);
  }
}
