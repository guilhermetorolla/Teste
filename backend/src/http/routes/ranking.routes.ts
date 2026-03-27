import type { FastifyInstance } from "fastify";
import { z } from "zod";
import type { GetRankingUseCase, GetDashboardOverviewUseCase } from "@application/use-cases/ranking/RankingUseCases";
import type { buildAuthMiddleware } from "@http/middlewares/auth.middleware";

export function rankingRoutes(
  getRanking: GetRankingUseCase,
  auth: ReturnType<typeof buildAuthMiddleware>
) {
  return async (app: FastifyInstance) => {
    // GET /ranking?limit=50
    app.get("/", { preHandler: [auth.authenticate] }, async (req, reply) => {
      const { limit } = z.object({ limit: z.coerce.number().max(200).default(50) }).parse(req.query);
      const result = await getRanking.execute(limit);
      return reply.send({ success: true, data: result });
    });
  };
}

export function dashboardRoutes(
  getDashboardOverview: GetDashboardOverviewUseCase,
  auth: ReturnType<typeof buildAuthMiddleware>
) {
  return async (app: FastifyInstance) => {
    // GET /dashboard/overview
    app.get("/overview", { preHandler: [auth.authenticate] }, async (_req, reply) => {
      const result = await getDashboardOverview.execute();
      return reply.send({ success: true, data: result });
    });
  };
}
