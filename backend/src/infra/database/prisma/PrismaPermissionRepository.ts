// src/infra/database/prisma/PrismaPermissionRepository.ts

import type { IPermissionRepository } from "@domain/repositories/IPermissionRepository";
import type { Permission, CreatePermissionInput } from "@domain/entities/Permission";
import { prisma } from "./client";

export class PrismaPermissionRepository implements IPermissionRepository {
  async findAll(): Promise<Permission[]> {
    return prisma.permission.findMany({ orderBy: [{ module: "asc" }, { action: "asc" }] }) as Promise<Permission[]>;
  }

  async findByModuleAction(module: string, action: string): Promise<Permission | null> {
    return prisma.permission.findUnique({
      where: { module_action: { module, action } },
    }) as Promise<Permission | null>;
  }

  async create(input: CreatePermissionInput): Promise<Permission> {
    return prisma.permission.create({ data: input }) as Promise<Permission>;
  }

  async getRolePermissions(role: string): Promise<Permission[]> {
    const rolePerms = await prisma.rolePermission.findMany({
      where: { role: role as any },
      include: { permission: true },
    });
    return rolePerms.map((rp) => rp.permission) as Permission[];
  }

  async setRolePermission(role: string, permissionId: string): Promise<void> {
    await prisma.rolePermission.upsert({
      where: { role_permissionId: { role: role as any, permissionId } },
      update: {},
      create: { role: role as any, permissionId },
    });
  }

  async removeRolePermission(role: string, permissionId: string): Promise<void> {
    await prisma.rolePermission.deleteMany({
      where: { role: role as any, permissionId },
    });
  }

  async getUserOverrides(userId: string): Promise<{ permissionId: string; granted: boolean }[]> {
    const overrides = await prisma.userRoleOverride.findMany({ where: { userId } });
    return overrides.map((o) => ({ permissionId: o.permissionId, granted: o.granted }));
  }

  async setUserOverride(userId: string, permissionId: string, granted: boolean): Promise<void> {
    await prisma.userRoleOverride.upsert({
      where: { userId_permissionId: { userId, permissionId } },
      update: { granted },
      create: { userId, permissionId, granted },
    });
  }

  async removeUserOverride(userId: string, permissionId: string): Promise<void> {
    await prisma.userRoleOverride.deleteMany({
      where: { userId, permissionId },
    });
  }

  async hasPermission(role: string, userId: string, module: string, action: string): Promise<boolean> {
    // 1. Encontrar a permissão
    const perm = await this.findByModuleAction(module, action);
    if (!perm) return false;

    // 2. Verificar override do user (tem prioridade)
    const override = await prisma.userRoleOverride.findUnique({
      where: { userId_permissionId: { userId, permissionId: perm.id } },
    });
    if (override) return override.granted;

    // 3. Verificar permissão do role
    const rolePerm = await prisma.rolePermission.findUnique({
      where: { role_permissionId: { role: role as any, permissionId: perm.id } },
    });
    return !!rolePerm;
  }
}
