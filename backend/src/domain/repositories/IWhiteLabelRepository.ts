export interface WhiteLabelConfig {
  id: string;
  companyName: string;
  companyLogo?: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  textColor: string;
  backgroundColor: string;
  favicon?: string;
  customCss?: string;
  updatedAt: Date;
  updatedBy?: string;
}

export interface IWhiteLabelRepository {
  getConfig(): Promise<WhiteLabelConfig>;
  updateConfig(data: Partial<Omit<WhiteLabelConfig, 'id' | 'updatedAt'>>, updatedBy?: string): Promise<WhiteLabelConfig>;
  resetToDefaults(): Promise<WhiteLabelConfig>;
}
