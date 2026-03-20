// src/domain/entities/Department.ts

export interface Department {
  id: string;
  name: string;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export type CreateDepartmentInput = Omit<Department, "id" | "createdAt" | "updatedAt">;
export type UpdateDepartmentInput = Partial<CreateDepartmentInput>;
