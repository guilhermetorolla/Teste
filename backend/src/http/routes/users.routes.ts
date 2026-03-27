import type { FastifyInstance } from "fastify";
import { z } from "zod";
import type {
  ListUsersUseCase,
  GetUserByIdUseCase,
  CreateUserUseCase,
  UpdateUserUseCase,
  SetUserStatusUseCase,
  DeleteUserUseCase,
} from "@application/use-cases/users/UserUseCases";
import type { buildAuthMiddleware } from "@http/middlewares/auth.middleware";

const createUserSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(["EMPLOYEE", "LEADER", "ADMIN"]).optional(),
  departmentId: z.string().uuid().optional(),
  avatarUrl: z.string().url().optional(),
});

const updateUserSchema = z.object({
  name: z.string().min(2).optional(),
  role: z.enum(["EMPLOYEE", "LEADER", "ADMIN"]).optional(),
  departmentId: z.string().uuid().optional(),
  avatarUrl: z.string().url().optional(),
});

export function userRoutes(
  listUsers: ListUsersUseCase,
  getUserById: GetUserByIdUseCase,
  createUser: CreateUserUseCase,
  updateUser: UpdateUserUseCase,
  setStatus: SetUserStatusUseCase,
  deleteUser: DeleteUserUseCase,
  auth: ReturnType<typeof buildAuthMiddleware>
) {
  return async (app: FastifyInstance) => {
    const adminOnly = [auth.authenticate, auth.requireRole("ADMIN")];
    const authenticated = [auth.authenticate];

    // GET /users
    app.get("/", { preHandler: authenticated }, async (req, reply) => {
      const result = await listUsers.execute(
        req.query as any,
        req.query as any
      );
      return reply.send({ success: true, ...result });
    });

    // GET /users/:id
    app.get<{ Params: { id: string } }>(
      "/:id",
      { preHandler: authenticated },
      async (req, reply) => {
        const result = await getUserById.execute(req.params.id);
        return reply.send({ success: true, data: result });
      }
    );

    // POST /users — admin cria usuários
    app.post("/", { preHandler: adminOnly }, async (req, reply) => {
      const body = createUserSchema.parse(req.body);
      const result = await createUser.execute(body);
      return reply.status(201).send({ success: true, data: result });
    });

    // PUT /users/:id
    app.put<{ Params: { id: string } }>(
      "/:id",
      { preHandler: adminOnly },
      async (req, reply) => {
        const body = updateUserSchema.parse(req.body);
        const result = await updateUser.execute(req.params.id, body);
        return reply.send({ success: true, data: result });
      }
    );

    // PATCH /users/:id/status
    app.patch<{ Params: { id: string } }>(
      "/:id/status",
      { preHandler: adminOnly },
      async (req, reply) => {
        const { active } = z.object({ active: z.boolean() }).parse(req.body);
        const result = await setStatus.execute(req.params.id, active);
        return reply.send({ success: true, data: result });
      }
    );

    // DELETE /users/:id
    app.delete<{ Params: { id: string } }>(
      "/:id",
      { preHandler: adminOnly },
      async (req, reply) => {
        const result = await deleteUser.execute(req.params.id);
        return reply.send({ success: true, data: result });
      }
    );
  };
}
