import type { FastifyInstance } from "fastify";
import { z } from "zod";
import type {
  ListCultureValuesUseCase,
  CreateCultureValueUseCase,
  UpdateCultureValueUseCase,
} from "@application/use-cases/culture/CultureValueUseCases";
import type { buildAuthMiddleware } from "@http/middlewares/auth.middleware";

const createSchema = z.object({
  name: z.string().min(2),
  description: z.string().min(10),
  icon: z.string().optional(),
  color: z.string().optional(),
});

const updateSchema = createSchema.partial().extend({
  active: z.boolean().optional(),
});

export function cultureValueRoutes(
  listValues: ListCultureValuesUseCase,
  createValue: CreateCultureValueUseCase,
  updateValue: UpdateCultureValueUseCase,
  auth: ReturnType<typeof buildAuthMiddleware>
) {
  return async (app: FastifyInstance) => {
    const authenticated = [auth.authenticate];
    const adminOnly = [auth.authenticate, auth.requireRole("ADMIN")];

    // GET /culture-values
    app.get("/", { preHandler: authenticated }, async (_req, reply) => {
      const result = await listValues.execute();
      return reply.send({ success: true, data: result });
    });

    // POST /culture-values
    app.post("/", { preHandler: adminOnly }, async (req, reply) => {
      const body = createSchema.parse(req.body);
      const result = await createValue.execute(body);
      return reply.status(201).send({ success: true, data: result });
    });

    // PUT /culture-values/:id
    app.put<{ Params: { id: string } }>(
      "/:id",
      { preHandler: adminOnly },
      async (req, reply) => {
        const body = updateSchema.parse(req.body);
        const result = await updateValue.execute(req.params.id, body);
        return reply.send({ success: true, data: result });
      }
    );
  };
}
