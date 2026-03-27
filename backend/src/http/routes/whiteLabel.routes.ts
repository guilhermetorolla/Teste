import type { FastifyInstance } from "fastify";
import { z } from "zod";
import type {
  GetWhiteLabelUseCase,
  UpdateWhiteLabelUseCase,
  ResetWhiteLabelUseCase,
} from "@application/use-cases/whiteLabel/WhiteLabelUseCases";
import type { buildAuthMiddleware } from "@http/middlewares/auth.middleware";

const updateWhiteLabelSchema = z.object({
  companyName: z.string().min(1).optional(),
  companyLogo: z.string().url().optional(),
  primaryColor: z.string().regex(/^#[0-9A-F]{6}$/i).optional(),
  secondaryColor: z.string().regex(/^#[0-9A-F]{6}$/i).optional(),
  accentColor: z.string().regex(/^#[0-9A-F]{6}$/i).optional(),
  textColor: z.string().regex(/^#[0-9A-F]{6}$/i).optional(),
  backgroundColor: z.string().regex(/^#[0-9A-F]{6}$/i).optional(),
  favicon: z.string().url().optional(),
  customCss: z.string().optional(),
});

export function whiteLabelRoutes(
  getWhiteLabel: GetWhiteLabelUseCase,
  updateWhiteLabel: UpdateWhiteLabelUseCase,
  resetWhiteLabel: ResetWhiteLabelUseCase,
  auth: ReturnType<typeof buildAuthMiddleware>
) {
  return async (app: FastifyInstance) => {
    const adminOnly = [auth.authenticate, auth.requireRole("ADMIN")];
    const authenticated = [auth.authenticate];

    // GET /white-label
    app.get("/", { preHandler: authenticated }, async (req, reply) => {
      const result = await getWhiteLabel.execute();
      return reply.send({ success: true, data: result });
    });

    // PUT /white-label
    app.put("/", { preHandler: adminOnly }, async (req, reply) => {
      const body = updateWhiteLabelSchema.parse(req.body);
      const userId = (req as any).userId || (req as any).user?.id;
      const result = await updateWhiteLabel.execute(body, userId);
      return reply.send({ success: true, data: result });
    });

    // POST /white-label/reset
    app.post("/reset", { preHandler: adminOnly }, async (req, reply) => {
      const result = await resetWhiteLabel.execute();
      return reply.send({ success: true, data: result });
    });
  };
}
