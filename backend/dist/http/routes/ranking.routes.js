"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rankingRoutes = rankingRoutes;
exports.dashboardRoutes = dashboardRoutes;
const zod_1 = require("zod");
function rankingRoutes(getRanking, auth) {
    return async (app) => {
        // GET /ranking?limit=50
        app.get("/", { preHandler: [auth.authenticate] }, async (req, reply) => {
            const { limit } = zod_1.z.object({ limit: zod_1.z.coerce.number().max(200).default(50) }).parse(req.query);
            const result = await getRanking.execute(limit);
            return reply.send({ success: true, data: result });
        });
    };
}
function dashboardRoutes(getDashboardOverview, auth) {
    return async (app) => {
        // GET /dashboard/overview
        app.get("/overview", { preHandler: [auth.authenticate] }, async (_req, reply) => {
            const result = await getDashboardOverview.execute();
            return reply.send({ success: true, data: result });
        });
    };
}
