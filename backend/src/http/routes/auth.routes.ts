import type { FastifyInstance } from "fastify";
import { z } from "zod";
import type { LoginUseCase } from "@application/use-cases/auth/LoginUseCase";
import type { GetMeUseCase } from "@application/use-cases/auth/GetMeUseCase";
import type { buildAuthMiddleware } from "@http/middlewares/auth.middleware";

const loginSchema = z.object({
  email: z.string().email("E-mail inválido."),
  password: z.string().min(6, "Senha deve ter ao menos 6 caracteres."),
});

export function authRoutes(
  loginUseCase: LoginUseCase,
  getMeUseCase: GetMeUseCase,
  auth: ReturnType<typeof buildAuthMiddleware>
) {
  return async (app: FastifyInstance) => {
    // POST /auth/login
    app.post("/login", async (req, reply) => {
      const body = loginSchema.parse(req.body);
      const result = await loginUseCase.execute(body);
      return reply.status(200).send({ success: true, data: result });
    });

    // GET /auth/me
    app.get("/me", { preHandler: [auth.authenticate] }, async (req, reply) => {
      const result = await getMeUseCase.execute(req.currentUser.sub);
      return reply.send({ success: true, data: result });
    });
  };
}
