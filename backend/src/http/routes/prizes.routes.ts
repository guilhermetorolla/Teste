// src/http/routes/prizes.routes.ts

import type { FastifyInstance } from "fastify";
import { z } from "zod";
import type {
  ListPrizesUseCase,
  GetPrizeByIdUseCase,
  CreatePrizeUseCase,
  UpdatePrizeUseCase,
  DeletePrizeUseCase,
  RedeemPrizeUseCase,
  ListUserRedemptionsUseCase,
} from "@application/use-cases/prizes/PrizeUseCases";
import type { buildAuthMiddleware } from "@http/middlewares/auth.middleware";

const createSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
  imageUrl: z.string().url().optional(),
  cost: z.number().int().positive(),
  stock: z.number().int().min(0).optional(),
  active: z.boolean().optional(),
});

const updateSchema = createSchema.partial();

export function prizeRoutes(
  listPrizes: ListPrizesUseCase,
  getPrizeById: GetPrizeByIdUseCase,
  createPrize: CreatePrizeUseCase,
  updatePrize: UpdatePrizeUseCase,
  deletePrize: DeletePrizeUseCase,
  redeemPrize: RedeemPrizeUseCase,
  listRedemptions: ListUserRedemptionsUseCase,
  auth: ReturnType<typeof buildAuthMiddleware>
) {
  return async (app: FastifyInstance) => {
    const authenticated = [auth.authenticate];
    const adminOnly = [auth.authenticate, auth.requireRole("ADMIN")];

    // GET /prizes
    app.get("/", { preHandler: authenticated }, async (req, reply) => {
      const query = req.query as Record<string, string>;
      const onlyActive = query.active === "true";
      const result = await listPrizes.execute(onlyActive);
      return reply.send({ success: true, data: result });
    });

    // GET /prizes/:id
    app.get<{ Params: { id: string } }>(
      "/:id",
      { preHandler: authenticated },
      async (req, reply) => {
        const result = await getPrizeById.execute(req.params.id);
        return reply.send({ success: true, data: result });
      }
    );

    // POST /prizes — admin cria prêmios
    app.post("/", { preHandler: adminOnly }, async (req, reply) => {
      const body = createSchema.parse(req.body);
      const result = await createPrize.execute({
        name: body.name,
        description: body.description ?? null,
        imageUrl: body.imageUrl ?? null,
        cost: body.cost,
        stock: body.stock ?? 0,
        active: body.active ?? true,
      });
      return reply.status(201).send({ success: true, data: result });
    });

    // PUT /prizes/:id
    app.put<{ Params: { id: string } }>(
      "/:id",
      { preHandler: adminOnly },
      async (req, reply) => {
        const body = updateSchema.parse(req.body);
        const result = await updatePrize.execute(req.params.id, body);
        return reply.send({ success: true, data: result });
      }
    );

    // DELETE /prizes/:id (soft delete)
    app.delete<{ Params: { id: string } }>(
      "/:id",
      { preHandler: adminOnly },
      async (req, reply) => {
        await deletePrize.execute(req.params.id);
        return reply.status(204).send();
      }
    );

    // POST /prizes/:id/redeem — user resgata prêmio
    app.post<{ Params: { id: string } }>(
      "/:id/redeem",
      { preHandler: authenticated },
      async (req, reply) => {
        const result = await redeemPrize.execute(req.currentUser.sub, req.params.id);
        return reply.status(201).send({ success: true, data: result });
      }
    );

    // GET /prizes/redemptions/me — histórico de resgates do user
    app.get("/redemptions/me", { preHandler: authenticated }, async (req, reply) => {
      const result = await listRedemptions.execute(req.currentUser.sub);
      return reply.send({ success: true, data: result });
    });
  };
}
