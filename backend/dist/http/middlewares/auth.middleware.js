"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildAuthMiddleware = buildAuthMiddleware;
const AppError_1 = require("../../shared/errors/AppError");
function buildAuthMiddleware(tokenService) {
    /**
     * authenticate — verifica o token JWT e popula request.currentUser
     * Use como preHandler em rotas protegidas.
     */
    async function authenticate(req, reply) {
        const authHeader = req.headers.authorization;
        if (!authHeader?.startsWith("Bearer ")) {
            throw new AppError_1.UnauthorizedError("Token não fornecido.");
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
    function requireRole(...roles) {
        return async function (req, _reply) {
            if (!roles.includes(req.currentUser.role)) {
                throw new AppError_1.ForbiddenError(`Acesso restrito a: ${roles.join(", ")}.`);
            }
        };
    }
    return { authenticate, requireRole };
}
