// src/domain/repositories/IPermissionRepository.ts

import type { Permission, CreatePermissionInput } from "../entities/Permission";

export interface IPermissionRepository {
  findAll(): Promise<Permission[]>;
  findByModuleAction(module: string, action: string): Promise<Permission | null>;
  create(input: CreatePermissionInput): Promise<Permission>;
  getRolePermissions(role: string): Promise<Permission[]>;
  setRolePermission(role: string, permissionId: string): Promise<void>;
  removeRolePermission(role: string, permissionId: string): Promise<void>;
  getUserOverrides(userId: string): Promise<{ permissionId: string; granted: boolean }[]>;
  setUserOverride(userId: string, permissionId: string, granted: boolean): Promise<void>;
  removeUserOverride(userId: string, permissionId: string): Promise<void>;
  hasPermission(role: string, userId: string, module: string, action: string): Promise<boolean>;
}
