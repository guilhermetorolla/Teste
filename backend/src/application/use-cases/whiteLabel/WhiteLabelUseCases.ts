import type { IWhiteLabelRepository, WhiteLabelConfig } from "@domain/repositories/IWhiteLabelRepository";

export class GetWhiteLabelUseCase {
  constructor(private whiteLabelRepo: IWhiteLabelRepository) {}

  async execute(): Promise<WhiteLabelConfig> {
    return this.whiteLabelRepo.getConfig();
  }
}

export class UpdateWhiteLabelUseCase {
  constructor(private whiteLabelRepo: IWhiteLabelRepository) {}

  async execute(data: Partial<Omit<WhiteLabelConfig, 'id' | 'updatedAt'>>, updatedBy?: string): Promise<WhiteLabelConfig> {
    return this.whiteLabelRepo.updateConfig(data, updatedBy);
  }
}

export class ResetWhiteLabelUseCase {
  constructor(private whiteLabelRepo: IWhiteLabelRepository) {}

  async execute(): Promise<WhiteLabelConfig> {
    return this.whiteLabelRepo.resetToDefaults();
  }
}
