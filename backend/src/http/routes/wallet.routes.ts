// src/http/routes/wallet.routes.ts

import type { FastifyInstance } from "fastify";
import type {
  GetWalletBalanceUseCase,
  GetWalletHistoryUseCase,
} from "@application/use-cases/wallet/WalletUseCases";
import type { buildAuthMiddleware } from "@http/middlewares/auth.middleware";

export function walletRoutes(
  getBalance: GetWalletBalanceUseCase,
  getHistory: GetWalletHistoryUseCase,
  auth: ReturnType<typeof buildAuthMiddleware>
) {
  return async (app: FastifyInstance) => {
    const authenticated = [auth.authenticate];

    // GET /wallet/balance — saldo do user autenticado
    app.get("/balance", { preHandler: authenticated }, async (req, reply) => {
      const result = await getBalance.execute(req.currentUser.sub);
      return reply.send({ success: true, data: result });
    });

    // GET /wallet/history — extrato do user autenticado
    app.get("/history", { preHandler: authenticated }, async (req, reply) => {
      const result = await getHistory.execute(req.currentUser.sub);
      return reply.send({ success: true, data: result });
    });
  };
}
