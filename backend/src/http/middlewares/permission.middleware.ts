// src/http/middlewares/permission.middleware.ts

import type { FastifyRequest, FastifyReply } from "fastify";
import type { IPermissionRepository } from "@domain/repositories/IPermissionRepository";
import { ForbiddenError } from "@shared/errors/AppError";

/**
 * Middleware factory para verificação de permissões granulares.
 *
 * Uso:
 *   preHandler: [auth.authenticate, checkPermission("feedbacks", "approve")]
 *
 * Fluxo:
 *   1. Verifica se o user autenticado tem a permissão (module.action)
 *   2. Primeiro verifica overrides individuais do user
 *   3. Depois verifica permissões do role
 *   4. Se não tiver permissão, retorna 403
 *
 * Nota: Este middleware depende de auth.authenticate ter sido executado antes,
 * pois usa req.currentUser para obter role e userId.
 *
 * PONTO DE INTEGRAÇÃO FUTURA:
 * Atualmente as permissões são verificadas no banco de dados.
 * Para performance, pode-se adicionar cache (Redis/in-memory) aqui.
 */
export function buildPermissionMiddleware(permissionRepo: IPermissionRepository) {
  function checkPermission(module: string, action: string) {
    return async function (req: FastifyRequest, _reply: FastifyReply) {
      const { role, sub: userId } = req.currentUser;

      // ADMIN tem acesso total por padrão
      if (role === "ADMIN") return;

      const allowed = await permissionRepo.hasPermission(role, userId, module, action);
      if (!allowed) {
        throw new ForbiddenError(
          `Sem permissão para ${module}.${action}.`
        );
      }
    };
  }

  return { checkPermission };
}
