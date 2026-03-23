// src/http/routes/permissions.routes.ts

import type { FastifyInstance } from "fastify";
import { z } from "zod";
import type {
  ListPermissionsUseCase,
  CreatePermissionUseCase,
  GetRolePermissionsUseCase,
  SetRolePermissionUseCase,
  RemoveRolePermissionUseCase,
  CheckPermissionUseCase,
} from "@application/use-cases/permissions/PermissionUseCases";
import type { buildAuthMiddleware } from "@http/middlewares/auth.middleware";

const createPermSchema = z.object({
  module: z.string().min(1),
  action: z.string().min(1),
  description: z.string().optional(),
});

const rolePermSchema = z.object({
  permissionId: z.string().uuid(),
});

export function permissionRoutes(
  listPerms: ListPermissionsUseCase,
  createPerm: CreatePermissionUseCase,
  getRolePerms: GetRolePermissionsUseCase,
  setRolePerm: SetRolePermissionUseCase,
  removeRolePerm: RemoveRolePermissionUseCase,
  checkPerm: CheckPermissionUseCase,
  auth: ReturnType<typeof buildAuthMiddleware>
) {
  return async (app: FastifyInstance) => {
    const adminOnly = [auth.authenticate, auth.requireRole("ADMIN")];
    const authenticated = [auth.authenticate];

    // GET /permissions — lista todas as permissões
    app.get("/", { preHandler: adminOnly }, async (_req, reply) => {
      const result = await listPerms.execute();
      return reply.send({ success: true, data: result });
    });

    // POST /permissions — cria nova permissão
    app.post("/", { preHandler: adminOnly }, async (req, reply) => {
      const body = createPermSchema.parse(req.body);
      const result = await createPerm.execute({
        module: body.module,
        action: body.action,
        description: body.description ?? null,
      });
      return reply.status(201).send({ success: true, data: result });
    });

    // GET /permissions/roles/:role — permissões de um role
    app.get<{ Params: { role: string } }>(
      "/roles/:role",
      { preHandler: adminOnly },
      async (req, reply) => {
        const result = await getRolePerms.execute(req.params.role);
        return reply.send({ success: true, data: result });
      }
    );

    // POST /permissions/roles/:role — atribui permissão a um role
    app.post<{ Params: { role: string } }>(
      "/roles/:role",
      { preHandler: adminOnly },
      async (req, reply) => {
        const { permissionId } = rolePermSchema.parse(req.body);
        await setRolePerm.execute(req.params.role, permissionId);
        return reply.status(201).send({ success: true });
      }
    );

    // DELETE /permissions/roles/:role/:permissionId — remove permissão de um role
    app.delete<{ Params: { role: string; permissionId: string } }>(
      "/roles/:role/:permissionId",
      { preHandler: adminOnly },
      async (req, reply) => {
        await removeRolePerm.execute(req.params.role, req.params.permissionId);
        return reply.status(204).send();
      }
    );

    // GET /permissions/check — verifica se o user autenticado tem permissão
    app.get("/check", { preHandler: authenticated }, async (req, reply) => {
      const query = req.query as Record<string, string>;
      const module = query.module;
      const action = query.action;
      if (!module || !action) {
        return reply.status(400).send({
          success: false,
          error: { code: "VALIDATION_ERROR", message: "Parâmetros module e action são obrigatórios." },
        });
      }
      const allowed = await checkPerm.execute(
        req.currentUser.role,
        req.currentUser.sub,
        module,
        action
      );
      return reply.send({ success: true, data: { allowed } });
    });
  };
}
