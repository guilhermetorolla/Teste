// src/http/routes/mural.routes.ts

import type { FastifyInstance } from "fastify";
import { z } from "zod";
import type {
  ListMuralEventsUseCase,
  ListActiveMuralEventsUseCase,
  GetMuralEventByIdUseCase,
  CreateMuralEventUseCase,
  UpdateMuralEventUseCase,
  DeleteMuralEventUseCase,
} from "@application/use-cases/mural/MuralUseCases";
import type { buildAuthMiddleware } from "@http/middlewares/auth.middleware";

const createSchema = z.object({
  type: z.enum(["FEEDBACK_APPROVED", "ACHIEVEMENT", "ANNOUNCEMENT", "CUSTOM"]),
  feedbackId: z.string().uuid().optional(),
  title: z.string().min(1),
  message: z.string().min(1),
  imageUrl: z.string().url().optional(),
  authorName: z.string().optional(),
  recipientName: z.string().optional(),
  highlight: z.boolean().optional(),
  expiresAt: z.string().datetime().optional(),
});

const updateSchema = createSchema.partial().extend({
  active: z.boolean().optional(),
});

export function muralRoutes(
  listEvents: ListMuralEventsUseCase,
  listActive: ListActiveMuralEventsUseCase,
  getById: GetMuralEventByIdUseCase,
  createEvent: CreateMuralEventUseCase,
  updateEvent: UpdateMuralEventUseCase,
  deleteEvent: DeleteMuralEventUseCase,
  auth: ReturnType<typeof buildAuthMiddleware>
) {
  return async (app: FastifyInstance) => {
    const authenticated = [auth.authenticate];
    const adminOnly = [auth.authenticate, auth.requireRole("ADMIN")];

    // GET /mural — lista todos (admin/gestão)
    app.get("/", { preHandler: authenticated }, async (req, reply) => {
      const query = req.query as Record<string, string>;
      const filters = {
        type: query.type,
        active: query.active === "true" ? true : query.active === "false" ? false : undefined,
        highlight: query.highlight === "true" ? true : undefined,
      };
      const result = await listEvents.execute(filters);
      return reply.send({ success: true, data: result });
    });

    // GET /mural/active — lista eventos ativos (público para TV/display)
    app.get("/active", async (_req, reply) => {
      const result = await listActive.execute();
      return reply.send({ success: true, data: result });
    });

    // GET /mural/:id
    app.get<{ Params: { id: string } }>(
      "/:id",
      { preHandler: authenticated },
      async (req, reply) => {
        const result = await getById.execute(req.params.id);
        return reply.send({ success: true, data: result });
      }
    );

    // POST /mural
    app.post("/", { preHandler: adminOnly }, async (req, reply) => {
      const body = createSchema.parse(req.body);
      const result = await createEvent.execute({
        ...body,
        feedbackId: body.feedbackId ?? null,
        imageUrl: body.imageUrl ?? null,
        authorName: body.authorName ?? null,
        recipientName: body.recipientName ?? null,
        highlight: body.highlight ?? false,
        active: true,
        expiresAt: body.expiresAt ? new Date(body.expiresAt) : null,
      });
      return reply.status(201).send({ success: true, data: result });
    });

    // PUT /mural/:id
    app.put<{ Params: { id: string } }>(
      "/:id",
      { preHandler: adminOnly },
      async (req, reply) => {
        const body = updateSchema.parse(req.body);
        const updateData: Record<string, unknown> = { ...body };
        if (body.expiresAt) updateData.expiresAt = new Date(body.expiresAt);
        const result = await updateEvent.execute(req.params.id, updateData as any);
        return reply.send({ success: true, data: result });
      }
    );

    // DELETE /mural/:id
    app.delete<{ Params: { id: string } }>(
      "/:id",
      { preHandler: adminOnly },
      async (req, reply) => {
        await deleteEvent.execute(req.params.id);
        return reply.status(204).send();
      }
    );
  };
}
