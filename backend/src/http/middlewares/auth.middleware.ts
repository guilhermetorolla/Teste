import type { FastifyRequest, FastifyReply } from "fastify";
import fp from "fastify-plugin";
import type { ITokenService } from "@domain/services/ITokenService";
import type { UserRole } from "@domain/entities/User";
import { UnauthorizedError, ForbiddenError } from "@shared/errors/AppError";

// Extende o tipo do request para incluir o usuário autenticado
declare module "fastify" {
  interface FastifyRequest {
    currentUser: {
      sub: string;
      email: string;
      role: UserRole;
      name: string;
    };
  }
}

export function buildAuthMiddleware(tokenService: ITokenService) {
  /**
   * authenticate — verifica o token JWT e popula request.currentUser
   * Use como preHandler em rotas protegidas.
   */
  async function authenticate(req: FastifyRequest, reply: FastifyReply) {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      throw new UnauthorizedError("Token não fornecido.");
    }
    const token = authHeader.slice(7);
    req.currentUser = tokenService.verify(token);
  }

  /**
   * requireRole — factory que retorna um preHandler verificando o role.
   * Deve ser usado DEPOIS do authenticate.
   *
   * Uso: preHandler: [authenticate, requireRole("ADMIN")]
   */
  function requireRole(...roles: UserRole[]) {
    return async function (req: FastifyRequest, _reply: FastifyReply) {
      if (!roles.includes(req.currentUser.role)) {
        throw new ForbiddenError(
          `Acesso restrito a: ${roles.join(", ")}.`
        );
      }
    };
  }

  return { authenticate, requireRole };
}
