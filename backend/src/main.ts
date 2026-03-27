import "dotenv/config";
import Fastify from "fastify";
import cors from "@fastify/cors";

import { env } from "@infra/config/env";

// ── Infra: repositórios Prisma ─────────────────────────────────────────────
import { PrismaUserRepository } from "@infra/database/prisma/PrismaUserRepository";
import { PrismaDepartmentRepository } from "@infra/database/prisma/PrismaDepartmentRepository";
import { PrismaFeedbackRepository } from "@infra/database/prisma/PrismaFeedbackRepository";
import { PrismaCultureValueRepository } from "@infra/database/prisma/PrismaCultureValueRepository";
import { PrismaPointTransactionRepository } from "@infra/database/prisma/PrismaPointTransactionRepository";
import { PrismaMuralEventRepository } from "@infra/database/prisma/PrismaMuralEventRepository";
import { PrismaPrizeRepository } from "@infra/database/prisma/PrismaPrizeRepository";
import { PrismaPermissionRepository } from "@infra/database/prisma/PrismaPermissionRepository";
import { PrismaAutomationRepository } from "@infra/database/prisma/PrismaAutomationRepository";
import { PrismaNotificationRepository } from "@infra/database/prisma/PrismaNotificationRepository";
import { PrismaWhiteLabelRepository } from "@infra/database/prisma/PrismaWhiteLabelRepository";

// ── Infra: serviços de auth ────────────────────────────────────────────────
import { BcryptPasswordHasher } from "@infra/auth/BcryptPasswordHasher";
import { JwtTokenService } from "@infra/auth/JwtTokenService";

// ── Infra: serviços de automação e notificação ─────────────────────────────
import { NoopAutomationDispatcher } from "@infra/automation/NoopAutomationDispatcher";
import { DatabaseNotificationService } from "@infra/notifications/DatabaseNotificationService";

// ── Application: use cases existentes ────────────────────────────────────────
import { LoginUseCase } from "@application/use-cases/auth/LoginUseCase";
import { GetMeUseCase } from "@application/use-cases/auth/GetMeUseCase";
import {
  ListUsersUseCase,
  GetUserByIdUseCase,
  CreateUserUseCase,
  UpdateUserUseCase,
  SetUserStatusUseCase,
} from "@application/use-cases/users/UserUseCases";
import {
  ListDepartmentsUseCase,
  CreateDepartmentUseCase,
  UpdateDepartmentUseCase,
} from "@application/use-cases/departments/DepartmentUseCases";
import {
  ListFeedbacksUseCase,
  GetFeedbackByIdUseCase,
  CreateFeedbackUseCase,
  ApproveFeedbackUseCase,
  RejectFeedbackUseCase,
} from "@application/use-cases/feedbacks/FeedbackUseCases";
import {
  GetRankingUseCase,
  GetDashboardOverviewUseCase,
} from "@application/use-cases/ranking/RankingUseCases";
import {
  ListCultureValuesUseCase,
  CreateCultureValueUseCase,
  UpdateCultureValueUseCase,
} from "@application/use-cases/culture/CultureValueUseCases";

// ── Application: novos use cases ─────────────────────────────────────────────
import {
  ListMuralEventsUseCase,
  ListActiveMuralEventsUseCase,
  GetMuralEventByIdUseCase,
  CreateMuralEventUseCase,
  UpdateMuralEventUseCase,
  DeleteMuralEventUseCase,
} from "@application/use-cases/mural/MuralUseCases";
import {
  ListPrizesUseCase,
  GetPrizeByIdUseCase,
  CreatePrizeUseCase,
  UpdatePrizeUseCase,
  DeletePrizeUseCase,
  RedeemPrizeUseCase,
  ListUserRedemptionsUseCase,
} from "@application/use-cases/prizes/PrizeUseCases";
import {
  GetWalletBalanceUseCase,
  GetWalletHistoryUseCase,
} from "@application/use-cases/wallet/WalletUseCases";
import {
  ListPermissionsUseCase,
  CreatePermissionUseCase,
  GetRolePermissionsUseCase,
  SetRolePermissionUseCase,
  RemoveRolePermissionUseCase,
  CheckPermissionUseCase,
} from "@application/use-cases/permissions/PermissionUseCases";
import {
  ListUserNotificationsUseCase,
  CountUnreadNotificationsUseCase,
  MarkNotificationReadUseCase,
  MarkAllNotificationsReadUseCase,
} from "@application/use-cases/notifications/NotificationUseCases";
import {
  EnqueueAutomationEventUseCase,
  ProcessPendingEventsUseCase,
  ListAutomationConfigsUseCase,
  UpsertAutomationConfigUseCase,
} from "@application/use-cases/automation/AutomationUseCases";
import {
  GetWhiteLabelUseCase,
  UpdateWhiteLabelUseCase,
  ResetWhiteLabelUseCase,
} from "@application/use-cases/whiteLabel/WhiteLabelUseCases";

// ── HTTP: middlewares e rotas ──────────────────────────────────────────────
import { buildAuthMiddleware } from "@http/middlewares/auth.middleware";
import { buildPermissionMiddleware } from "@http/middlewares/permission.middleware";
import { errorHandler } from "@http/middlewares/errorHandler";
import { authRoutes } from "@http/routes/auth.routes";
import { userRoutes } from "@http/routes/users.routes";
import { feedbackRoutes } from "@http/routes/feedbacks.routes";
import { departmentRoutes } from "@http/routes/departments.routes";
import { rankingRoutes, dashboardRoutes } from "@http/routes/ranking.routes";
import { cultureValueRoutes } from "@http/routes/culture.routes";
import { muralRoutes } from "@http/routes/mural.routes";
import { prizeRoutes } from "@http/routes/prizes.routes";
import { walletRoutes } from "@http/routes/wallet.routes";
import { permissionRoutes } from "@http/routes/permissions.routes";
import { notificationRoutes } from "@http/routes/notifications.routes";
import { automationRoutes } from "@http/routes/automation.routes";
import { whiteLabelRoutes } from "@http/routes/whiteLabel.routes";

async function bootstrap() {
  // ── 1. Instanciar repositórios ──────────────────────────────────────────
  //
  // ✅ PONTO DE EXTENSÃO — BANCO DE DADOS
  // Para trocar o banco, basta criar novos adaptadores e substituir aqui.
  // Nenhum use case, controller ou rota precisa ser alterado.

  const userRepo = new PrismaUserRepository();
  const deptRepo = new PrismaDepartmentRepository();
  const feedbackRepo = new PrismaFeedbackRepository();
  const cultureRepo = new PrismaCultureValueRepository();
  const pointRepo = new PrismaPointTransactionRepository();
  const muralRepo = new PrismaMuralEventRepository();
  const prizeRepo = new PrismaPrizeRepository();
  const permissionRepo = new PrismaPermissionRepository();
  const automationRepo = new PrismaAutomationRepository();
  const notificationRepo = new PrismaNotificationRepository();
  const whiteLabelRepo = new PrismaWhiteLabelRepository();

  // ── 2. Instanciar serviços ──────────────────────────────────────────────
  //
  // ✅ PONTO DE EXTENSÃO — AUTENTICAÇÃO
  // Para trocar o provider de auth, substitua apenas os adaptadores abaixo.
  // Nenhum use case, controller ou rota precisa ser alterado.

  const hasher = new BcryptPasswordHasher();
  const tokenService = new JwtTokenService();

  // ✅ PONTO DE INTEGRAÇÃO — AUTOMAÇÃO FÍSICA
  // Substituir NoopAutomationDispatcher por implementação real quando
  // o sistema de automação física estiver pronto.
  const automationDispatcher = new NoopAutomationDispatcher(automationRepo);

  // ✅ PONTO DE EXTENSÃO — NOTIFICAÇÕES
  // Para adicionar canais (e-mail, push, WebSocket), criar novo service
  // ou usar CompositeNotificationService.
  const notificationService = new DatabaseNotificationService(notificationRepo);

  // ── 3. Instanciar use cases (injeção de dependências manual) ────────────

  // Auth
  const loginUC = new LoginUseCase(userRepo, hasher, tokenService);
  const getMeUC = new GetMeUseCase(userRepo);

  // Users
  const listUsersUC = new ListUsersUseCase(userRepo);
  const getUserByIdUC = new GetUserByIdUseCase(userRepo);
  const createUserUC = new CreateUserUseCase(userRepo, hasher);
  const updateUserUC = new UpdateUserUseCase(userRepo);
  const setStatusUC = new SetUserStatusUseCase(userRepo);
  const deleteUserUC = new (require("@application/use-cases/users/UserUseCases").DeleteUserUseCase)(userRepo);

  // White Label
  const getWhiteLabelUC = new GetWhiteLabelUseCase(whiteLabelRepo);
  const updateWhiteLabelUC = new UpdateWhiteLabelUseCase(whiteLabelRepo);
  const resetWhiteLabelUC = new ResetWhiteLabelUseCase(whiteLabelRepo);

  // Departments
  const listDeptsUC = new ListDepartmentsUseCase(deptRepo);
  const createDeptUC = new CreateDepartmentUseCase(deptRepo);
  const updateDeptUC = new UpdateDepartmentUseCase(deptRepo);

  // Feedbacks
  const listFeedbacksUC = new ListFeedbacksUseCase(feedbackRepo);
  const getFeedbackUC = new GetFeedbackByIdUseCase(feedbackRepo);
  const createFeedbackUC = new CreateFeedbackUseCase(feedbackRepo, userRepo, cultureRepo);
  const approveUC = new ApproveFeedbackUseCase(feedbackRepo, pointRepo);
  const rejectUC = new RejectFeedbackUseCase(feedbackRepo);

  // Ranking & Dashboard
  const getRankingUC = new GetRankingUseCase(pointRepo);
  const getDashboardUC = new GetDashboardOverviewUseCase(userRepo, feedbackRepo, pointRepo);

  // Culture Values
  const listCultureUC = new ListCultureValuesUseCase(cultureRepo);
  const createCultureUC = new CreateCultureValueUseCase(cultureRepo);
  const updateCultureUC = new UpdateCultureValueUseCase(cultureRepo);

  // Mural
  const listMuralUC = new ListMuralEventsUseCase(muralRepo);
  const listActiveMuralUC = new ListActiveMuralEventsUseCase(muralRepo);
  const getMuralByIdUC = new GetMuralEventByIdUseCase(muralRepo);
  const createMuralUC = new CreateMuralEventUseCase(muralRepo);
  const updateMuralUC = new UpdateMuralEventUseCase(muralRepo);
  const deleteMuralUC = new DeleteMuralEventUseCase(muralRepo);

  // Prizes
  const listPrizesUC = new ListPrizesUseCase(prizeRepo);
  const getPrizeByIdUC = new GetPrizeByIdUseCase(prizeRepo);
  const createPrizeUC = new CreatePrizeUseCase(prizeRepo);
  const updatePrizeUC = new UpdatePrizeUseCase(prizeRepo);
  const deletePrizeUC = new DeletePrizeUseCase(prizeRepo);
  const redeemPrizeUC = new RedeemPrizeUseCase(prizeRepo, pointRepo);
  const listRedemptionsUC = new ListUserRedemptionsUseCase(prizeRepo);

  // Wallet
  const getBalanceUC = new GetWalletBalanceUseCase(pointRepo);
  const getHistoryUC = new GetWalletHistoryUseCase(pointRepo);

  // Permissions
  const listPermsUC = new ListPermissionsUseCase(permissionRepo);
  const createPermUC = new CreatePermissionUseCase(permissionRepo);
  const getRolePermsUC = new GetRolePermissionsUseCase(permissionRepo);
  const setRolePermUC = new SetRolePermissionUseCase(permissionRepo);
  const removeRolePermUC = new RemoveRolePermissionUseCase(permissionRepo);
  const checkPermUC = new CheckPermissionUseCase(permissionRepo);

  // Notifications
  const listNotifsUC = new ListUserNotificationsUseCase(notificationRepo);
  const countUnreadUC = new CountUnreadNotificationsUseCase(notificationRepo);
  const markReadUC = new MarkNotificationReadUseCase(notificationRepo);
  const markAllReadUC = new MarkAllNotificationsReadUseCase(notificationRepo);

  // Automation
  const enqueueAutomationUC = new EnqueueAutomationEventUseCase(automationRepo);
  const processEventsUC = new ProcessPendingEventsUseCase(automationRepo, automationDispatcher);
  const listAutoConfigsUC = new ListAutomationConfigsUseCase(automationRepo);
  const upsertAutoConfigUC = new UpsertAutomationConfigUseCase(automationRepo);

  // ── 4. Construir middlewares ────────────────────────────────────────────
  const auth = buildAuthMiddleware(tokenService);
  const permissions = buildPermissionMiddleware(permissionRepo);

  // ── 5. Criar e configurar servidor Fastify ──────────────────────────────
  const app = Fastify({
    logger: env.NODE_ENV === "development"
      ? { transport: { target: "pino-pretty", options: { colorize: true } } }
      : true,
  });

  await app.register(cors, {
    origin: env.CORS_ORIGIN,
    credentials: true,
  });

  // Error handler global
  app.setErrorHandler(errorHandler);

  // ── 6. Registrar rotas ──────────────────────────────────────────────────

  // Rotas existentes
  app.register(authRoutes(loginUC, getMeUC, auth), { prefix: "/auth" });
  app.register(userRoutes(listUsersUC, getUserByIdUC, createUserUC, updateUserUC, setStatusUC, deleteUserUC, auth), { prefix: "/users" });
  app.register(departmentRoutes(listDeptsUC, createDeptUC, updateDeptUC, auth), { prefix: "/departments" });
  app.register(feedbackRoutes(listFeedbacksUC, getFeedbackUC, createFeedbackUC, approveUC, rejectUC, auth), { prefix: "/feedbacks" });
  app.register(rankingRoutes(getRankingUC, auth), { prefix: "/ranking" });
  app.register(dashboardRoutes(getDashboardUC, auth), { prefix: "/dashboard" });
  app.register(cultureValueRoutes(listCultureUC, createCultureUC, updateCultureUC, auth), { prefix: "/culture-values" });

  // Novas rotas
  app.register(muralRoutes(listMuralUC, listActiveMuralUC, getMuralByIdUC, createMuralUC, updateMuralUC, deleteMuralUC, auth), { prefix: "/mural" });
  app.register(prizeRoutes(listPrizesUC, getPrizeByIdUC, createPrizeUC, updatePrizeUC, deletePrizeUC, redeemPrizeUC, listRedemptionsUC, auth), { prefix: "/prizes" });
  app.register(walletRoutes(getBalanceUC, getHistoryUC, auth), { prefix: "/wallet" });
  app.register(permissionRoutes(listPermsUC, createPermUC, getRolePermsUC, setRolePermUC, removeRolePermUC, checkPermUC, auth), { prefix: "/permissions" });
  app.register(notificationRoutes(listNotifsUC, countUnreadUC, markReadUC, markAllReadUC, auth), { prefix: "/notifications" });
  app.register(automationRoutes(listAutoConfigsUC, upsertAutoConfigUC, processEventsUC, auth), { prefix: "/automation" });
  app.register(whiteLabelRoutes(getWhiteLabelUC, updateWhiteLabelUC, resetWhiteLabelUC, auth), { prefix: "/white-label" });

  // Health check
  app.get("/health", async () => ({ status: "ok", timestamp: new Date().toISOString() }));

  // ── 7. Start ────────────────────────────────────────────────────────────
  try {
    await app.listen({ port: env.PORT, host: "0.0.0.0" });
    console.log(`\n🚀 IbiúNET Reconhece API rodando em http://localhost:${env.PORT}\n`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

bootstrap();
