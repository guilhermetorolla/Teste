// src/application/use-cases/permissions/PermissionUseCases.ts

import type { IPermissionRepository } from "@domain/repositories/IPermissionRepository";
import type { CreatePermissionInput } from "@domain/entities/Permission";
import { ConflictError, NotFoundError } from "@shared/errors/AppError";

// ─── List All Permissions ─────────────────────────────────────────────────────

export class ListPermissionsUseCase {
  constructor(private permRepo: IPermissionRepository) {}

  async execute() {
    return this.permRepo.findAll();
  }
}

// ─── Create Permission ────────────────────────────────────────────────────────

export class CreatePermissionUseCase {
  constructor(private permRepo: IPermissionRepository) {}

  async execute(input: CreatePermissionInput) {
    const existing = await this.permRepo.findByModuleAction(input.module, input.action);
    if (existing) throw new ConflictError(`Permissão ${input.module}.${input.action} já existe.`);
    return this.permRepo.create(input);
  }
}

// ─── Get Role Permissions ─────────────────────────────────────────────────────

export class GetRolePermissionsUseCase {
  constructor(private permRepo: IPermissionRepository) {}

  async execute(role: string) {
    return this.permRepo.getRolePermissions(role);
  }
}

// ─── Set Role Permission ──────────────────────────────────────────────────────

export class SetRolePermissionUseCase {
  constructor(private permRepo: IPermissionRepository) {}

  async execute(role: string, permissionId: string) {
    await this.permRepo.setRolePermission(role, permissionId);
  }
}

// ─── Remove Role Permission ──────────────────────────────────────────────────

export class RemoveRolePermissionUseCase {
  constructor(private permRepo: IPermissionRepository) {}

  async execute(role: string, permissionId: string) {
    await this.permRepo.removeRolePermission(role, permissionId);
  }
}

// ─── Check Permission ─────────────────────────────────────────────────────────

export class CheckPermissionUseCase {
  constructor(private permRepo: IPermissionRepository) {}

  async execute(role: string, userId: string, module: string, action: string) {
    return this.permRepo.hasPermission(role, userId, module, action);
  }
}
