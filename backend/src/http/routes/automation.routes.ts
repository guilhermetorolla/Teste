// src/http/routes/automation.routes.ts

import type { FastifyInstance } from "fastify";
import { z } from "zod";
import type {
  ListAutomationConfigsUseCase,
  UpsertAutomationConfigUseCase,
  ProcessPendingEventsUseCase,
} from "@application/use-cases/automation/AutomationUseCases";
import type { buildAuthMiddleware } from "@http/middlewares/auth.middleware";

const configSchema = z.object({
  eventType: z.enum(["FEEDBACK_APPROVED", "PRIZE_REDEEMED", "MURAL_DISPLAY", "CUSTOM"]),
  endpoint: z.string().url().optional(),
  method: z.enum(["POST", "PUT", "PATCH"]).optional(),
  headers: z.record(z.string()).optional(),
  active: z.boolean().optional(),
});

export function automationRoutes(
  listConfigs: ListAutomationConfigsUseCase,
  upsertConfig: UpsertAutomationConfigUseCase,
  processEvents: ProcessPendingEventsUseCase,
  auth: ReturnType<typeof buildAuthMiddleware>
) {
  return async (app: FastifyInstance) => {
    const adminOnly = [auth.authenticate, auth.requireRole("ADMIN")];

    // GET /automation/configs — lista configurações de automação
    app.get("/configs", { preHandler: adminOnly }, async (_req, reply) => {
      const result = await listConfigs.execute();
      return reply.send({ success: true, data: result });
    });

    // POST /automation/configs — cria/atualiza configuração
    app.post("/configs", { preHandler: adminOnly }, async (req, reply) => {
      const body = configSchema.parse(req.body);
      const result = await upsertConfig.execute({
        eventType: body.eventType,
        endpoint: body.endpoint ?? null,
        method: body.method ?? "POST",
        headers: body.headers ?? null,
        active: body.active ?? true,
      });
      return reply.status(201).send({ success: true, data: result });
    });

    // POST /automation/process — processa eventos pendentes (pode ser chamado por cron/scheduler)
    app.post("/process", { preHandler: adminOnly }, async (_req, reply) => {
      const results = await processEvents.execute();
      return reply.send({ success: true, data: results });
    });
  };
}
