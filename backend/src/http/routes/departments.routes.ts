import type { FastifyInstance } from "fastify";
import { z } from "zod";
import type {
  ListDepartmentsUseCase,
  CreateDepartmentUseCase,
  UpdateDepartmentUseCase,
} from "@application/use-cases/departments/DepartmentUseCases";
import type { buildAuthMiddleware } from "@http/middlewares/auth.middleware";

const createSchema = z.object({
  name: z.string().min(2, "Nome deve ter ao menos 2 caracteres."),
  description: z.string().optional(),
});

const updateSchema = z.object({
  name: z.string().min(2).optional(),
  description: z.string().optional(),
});

export function departmentRoutes(
  listDepartments: ListDepartmentsUseCase,
  createDepartment: CreateDepartmentUseCase,
  updateDepartment: UpdateDepartmentUseCase,
  auth: ReturnType<typeof buildAuthMiddleware>
) {
  return async (app: FastifyInstance) => {
    const authenticated = [auth.authenticate];
    const adminOnly = [auth.authenticate, auth.requireRole("ADMIN")];

    // GET /departments
    app.get("/", { preHandler: authenticated }, async (_req, reply) => {
      const result = await listDepartments.execute();
      return reply.send({ success: true, data: result });
    });

    // POST /departments
    app.post("/", { preHandler: adminOnly }, async (req, reply) => {
      const body = createSchema.parse(req.body);
      const result = await createDepartment.execute(body);
      return reply.status(201).send({ success: true, data: result });
    });

    // PUT /departments/:id
    app.put<{ Params: { id: string } }>(
      "/:id",
      { preHandler: adminOnly },
      async (req, reply) => {
        const body = updateSchema.parse(req.body);
        const result = await updateDepartment.execute(req.params.id, body);
        return reply.send({ success: true, data: result });
      }
    );
  };
}
