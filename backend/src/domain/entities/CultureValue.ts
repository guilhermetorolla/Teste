// CultureValue.ts
export interface CultureValue {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type CreateCultureValueInput = Omit<CultureValue, "id" | "createdAt" | "updatedAt">;
