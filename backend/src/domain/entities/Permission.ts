// src/domain/entities/Permission.ts

export interface Permission {
  id: string;
  module: string;
  action: string;
  description: string | null;
  createdAt: Date;
}

export interface RolePermission {
  id: string;
  role: string;
  permissionId: string;
  createdAt: Date;
}

export interface UserRoleOverride {
  id: string;
  userId: string;
  permissionId: string;
  granted: boolean;
  createdAt: Date;
}

export type CreatePermissionInput = Omit<Permission, "id" | "createdAt">;
