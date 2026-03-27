// src/http/routes/notifications.routes.ts

import type { FastifyInstance } from "fastify";
import type {
  ListUserNotificationsUseCase,
  CountUnreadNotificationsUseCase,
  MarkNotificationReadUseCase,
  MarkAllNotificationsReadUseCase,
} from "@application/use-cases/notifications/NotificationUseCases";
import type { buildAuthMiddleware } from "@http/middlewares/auth.middleware";

export function notificationRoutes(
  listNotifs: ListUserNotificationsUseCase,
  countUnread: CountUnreadNotificationsUseCase,
  markRead: MarkNotificationReadUseCase,
  markAllRead: MarkAllNotificationsReadUseCase,
  auth: ReturnType<typeof buildAuthMiddleware>
) {
  return async (app: FastifyInstance) => {
    const authenticated = [auth.authenticate];

    // GET /notifications — lista notificações do user
    app.get("/", { preHandler: authenticated }, async (req, reply) => {
      const query = req.query as Record<string, string>;
      const onlyUnread = query.unread === "true";
      const result = await listNotifs.execute(req.currentUser.sub, onlyUnread);
      return reply.send({ success: true, data: result });
    });

    // GET /notifications/unread-count
    app.get("/unread-count", { preHandler: authenticated }, async (req, reply) => {
      const result = await countUnread.execute(req.currentUser.sub);
      return reply.send({ success: true, data: result });
    });

    // PATCH /notifications/:id/read
    app.patch<{ Params: { id: string } }>(
      "/:id/read",
      { preHandler: authenticated },
      async (req, reply) => {
        await markRead.execute(req.params.id);
        return reply.send({ success: true });
      }
    );

    // PATCH /notifications/read-all
    app.patch("/read-all", { preHandler: authenticated }, async (req, reply) => {
      await markAllRead.execute(req.currentUser.sub);
      return reply.send({ success: true });
    });
  };
}
