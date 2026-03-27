import type { FastifyInstance } from "fastify";
import { z } from "zod";
import type {
  ListFeedbacksUseCase,
  GetFeedbackByIdUseCase,
  CreateFeedbackUseCase,
  ApproveFeedbackUseCase,
  RejectFeedbackUseCase,
} from "@application/use-cases/feedbacks/FeedbackUseCases";
import type { buildAuthMiddleware } from "@http/middlewares/auth.middleware";

const createFeedbackSchema = z.object({
  receiverId: z.string().uuid("ID do destinatário inválido."),
  departmentId: z.string().uuid().optional(),
  cultureValueId: z.string().uuid("ID do valor cultural inválido."),
  message: z.string().min(20, "Mensagem deve ter ao menos 20 caracteres.").max(1000),
  coins: z.number().int().min(1).max(100),
});

const rejectSchema = z.object({
  reason: z.string().min(5, "Informe o motivo da rejeição."),
});

const approveSchema = z.object({
  notes: z.string().optional(),
});

export function feedbackRoutes(
  listFeedbacks: ListFeedbacksUseCase,
  getFeedbackById: GetFeedbackByIdUseCase,
  createFeedback: CreateFeedbackUseCase,
  approveFeedback: ApproveFeedbackUseCase,
  rejectFeedback: RejectFeedbackUseCase,
  auth: ReturnType<typeof buildAuthMiddleware>
) {
  return async (app: FastifyInstance) => {
    const authenticated = [auth.authenticate];
    const leaderOrAdmin = [auth.authenticate, auth.requireRole("LEADER", "ADMIN")];

    // GET /feedbacks?status=PENDING&senderId=...&receiverId=...
    app.get("/", { preHandler: authenticated }, async (req, reply) => {
      const result = await listFeedbacks.execute(req.query as any, req.query as any);
      return reply.send({ success: true, ...result });
    });

    // GET /feedbacks/:id
    app.get<{ Params: { id: string } }>(
      "/:id",
      { preHandler: authenticated },
      async (req, reply) => {
        const result = await getFeedbackById.execute(req.params.id);
        return reply.send({ success: true, data: result });
      }
    );

    // POST /feedbacks
    app.post("/", { preHandler: authenticated }, async (req, reply) => {
      const body = createFeedbackSchema.parse(req.body);
      const result = await createFeedback.execute({
        ...body,
        senderId: req.currentUser.sub,
      });
      return reply.status(201).send({ success: true, data: result });
    });

    // PATCH /feedbacks/:id/approve
    app.patch<{ Params: { id: string } }>(
      "/:id/approve",
      { preHandler: leaderOrAdmin },
      async (req, reply) => {
        const body = approveSchema.parse(req.body ?? {});
        const result = await approveFeedback.execute(
          req.params.id,
          req.currentUser.sub,
          body.notes
        );
        return reply.send({ success: true, data: result });
      }
    );

    // PATCH /feedbacks/:id/reject
    app.patch<{ Params: { id: string } }>(
      "/:id/reject",
      { preHandler: leaderOrAdmin },
      async (req, reply) => {
        const { reason } = rejectSchema.parse(req.body);
        const result = await rejectFeedback.execute(req.params.id, reason);
        return reply.send({ success: true, data: result });
      }
    );
  };
}
