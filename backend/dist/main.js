"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const fastify_1 = __importDefault(require("fastify"));
const cors_1 = __importDefault(require("@fastify/cors"));
const env_1 = require("@infra/config/env");
// ── Infra: repositórios Prisma ─────────────────────────────────────────────
const PrismaUserRepository_1 = require("@infra/database/prisma/PrismaUserRepository");
const PrismaDepartmentRepository_1 = require("@infra/database/prisma/PrismaDepartmentRepository");
const PrismaFeedbackRepository_1 = require("@infra/database/prisma/PrismaFeedbackRepository");
const PrismaCultureValueRepository_1 = require("@infra/database/prisma/PrismaCultureValueRepository");
const PrismaPointTransactionRepository_1 = require("@infra/database/prisma/PrismaPointTransactionRepository");
const PrismaMuralEventRepository_1 = require("@infra/database/prisma/PrismaMuralEventRepository");
const PrismaPrizeRepository_1 = require("@infra/database/prisma/PrismaPrizeRepository");
const PrismaPermissionRepository_1 = require("@infra/database/prisma/PrismaPermissionRepository");
const PrismaAutomationRepository_1 = require("@infra/database/prisma/PrismaAutomationRepository");
const PrismaNotificationRepository_1 = require("@infra/database/prisma/PrismaNotificationRepository");
const PrismaWhiteLabelRepository_1 = require("@infra/database/prisma/PrismaWhiteLabelRepository");
// ── Infra: serviços de auth ────────────────────────────────────────────────
const BcryptPasswordHasher_1 = require("@infra/auth/BcryptPasswordHasher");
const JwtTokenService_1 = require("@infra/auth/JwtTokenService");
// ── Infra: serviços de automação e notificação ─────────────────────────────
const NoopAutomationDispatcher_1 = require("@infra/automation/NoopAutomationDispatcher");
const DatabaseNotificationService_1 = require("@infra/notifications/DatabaseNotificationService");
// ── Application: use cases existentes ────────────────────────────────────────
const LoginUseCase_1 = require("@application/use-cases/auth/LoginUseCase");
const GetMeUseCase_1 = require("@application/use-cases/auth/GetMeUseCase");
const UserUseCases_1 = require("@application/use-cases/users/UserUseCases");
const DepartmentUseCases_1 = require("@application/use-cases/departments/DepartmentUseCases");
const FeedbackUseCases_1 = require("@application/use-cases/feedbacks/FeedbackUseCases");
const RankingUseCases_1 = require("@application/use-cases/ranking/RankingUseCases");
const CultureValueUseCases_1 = require("@application/use-cases/culture/CultureValueUseCases");
// ── Application: novos use cases ─────────────────────────────────────────────
const MuralUseCases_1 = require("@application/use-cases/mural/MuralUseCases");
const PrizeUseCases_1 = require("@application/use-cases/prizes/PrizeUseCases");
const WalletUseCases_1 = require("@application/use-cases/wallet/WalletUseCases");
const PermissionUseCases_1 = require("@application/use-cases/permissions/PermissionUseCases");
const NotificationUseCases_1 = require("@application/use-cases/notifications/NotificationUseCases");
const AutomationUseCases_1 = require("@application/use-cases/automation/AutomationUseCases");
const WhiteLabelUseCases_1 = require("@application/use-cases/whiteLabel/WhiteLabelUseCases");
// ── HTTP: middlewares e rotas ──────────────────────────────────────────────
const auth_middleware_1 = require("@http/middlewares/auth.middleware");
const permission_middleware_1 = require("@http/middlewares/permission.middleware");
const errorHandler_1 = require("@http/middlewares/errorHandler");
const auth_routes_1 = require("@http/routes/auth.routes");
const users_routes_1 = require("@http/routes/users.routes");
const feedbacks_routes_1 = require("@http/routes/feedbacks.routes");
const departments_routes_1 = require("@http/routes/departments.routes");
const ranking_routes_1 = require("@http/routes/ranking.routes");
const culture_routes_1 = require("@http/routes/culture.routes");
const mural_routes_1 = require("@http/routes/mural.routes");
const prizes_routes_1 = require("@http/routes/prizes.routes");
const wallet_routes_1 = require("@http/routes/wallet.routes");
const permissions_routes_1 = require("@http/routes/permissions.routes");
const notifications_routes_1 = require("@http/routes/notifications.routes");
const automation_routes_1 = require("@http/routes/automation.routes");
const whiteLabel_routes_1 = require("@http/routes/whiteLabel.routes");
async function bootstrap() {
    // ── 1. Instanciar repositórios ──────────────────────────────────────────
    //
    // ✅ PONTO DE EXTENSÃO — BANCO DE DADOS
    // Para trocar o banco, basta criar novos adaptadores e substituir aqui.
    // Nenhum use case, controller ou rota precisa ser alterado.
    const userRepo = new PrismaUserRepository_1.PrismaUserRepository();
    const deptRepo = new PrismaDepartmentRepository_1.PrismaDepartmentRepository();
    const feedbackRepo = new PrismaFeedbackRepository_1.PrismaFeedbackRepository();
    const cultureRepo = new PrismaCultureValueRepository_1.PrismaCultureValueRepository();
    const pointRepo = new PrismaPointTransactionRepository_1.PrismaPointTransactionRepository();
    const muralRepo = new PrismaMuralEventRepository_1.PrismaMuralEventRepository();
    const prizeRepo = new PrismaPrizeRepository_1.PrismaPrizeRepository();
    const permissionRepo = new PrismaPermissionRepository_1.PrismaPermissionRepository();
    const automationRepo = new PrismaAutomationRepository_1.PrismaAutomationRepository();
    const notificationRepo = new PrismaNotificationRepository_1.PrismaNotificationRepository();
    const whiteLabelRepo = new PrismaWhiteLabelRepository_1.PrismaWhiteLabelRepository();
    // ── 2. Instanciar serviços ──────────────────────────────────────────────
    //
    // ✅ PONTO DE EXTENSÃO — AUTENTICAÇÃO
    // Para trocar o provider de auth, substitua apenas os adaptadores abaixo.
    // Nenhum use case, controller ou rota precisa ser alterado.
    const hasher = new BcryptPasswordHasher_1.BcryptPasswordHasher();
    const tokenService = new JwtTokenService_1.JwtTokenService();
    // ✅ PONTO DE INTEGRAÇÃO — AUTOMAÇÃO FÍSICA
    // Substituir NoopAutomationDispatcher por implementação real quando
    // o sistema de automação física estiver pronto.
    const automationDispatcher = new NoopAutomationDispatcher_1.NoopAutomationDispatcher(automationRepo);
    // ✅ PONTO DE EXTENSÃO — NOTIFICAÇÕES
    // Para adicionar canais (e-mail, push, WebSocket), criar novo service
    // ou usar CompositeNotificationService.
    const notificationService = new DatabaseNotificationService_1.DatabaseNotificationService(notificationRepo);
    // ── 3. Instanciar use cases (injeção de dependências manual) ────────────
    // Auth
    const loginUC = new LoginUseCase_1.LoginUseCase(userRepo, hasher, tokenService);
    const getMeUC = new GetMeUseCase_1.GetMeUseCase(userRepo);
    // Users
    const listUsersUC = new UserUseCases_1.ListUsersUseCase(userRepo);
    const getUserByIdUC = new UserUseCases_1.GetUserByIdUseCase(userRepo);
    const createUserUC = new UserUseCases_1.CreateUserUseCase(userRepo, hasher);
    const updateUserUC = new UserUseCases_1.UpdateUserUseCase(userRepo);
    const setStatusUC = new UserUseCases_1.SetUserStatusUseCase(userRepo);
    const deleteUserUC = new (require("@application/use-cases/users/UserUseCases").DeleteUserUseCase)(userRepo);
    // White Label
    const getWhiteLabelUC = new WhiteLabelUseCases_1.GetWhiteLabelUseCase(whiteLabelRepo);
    const updateWhiteLabelUC = new WhiteLabelUseCases_1.UpdateWhiteLabelUseCase(whiteLabelRepo);
    const resetWhiteLabelUC = new WhiteLabelUseCases_1.ResetWhiteLabelUseCase(whiteLabelRepo);
    // Departments
    const listDeptsUC = new DepartmentUseCases_1.ListDepartmentsUseCase(deptRepo);
    const createDeptUC = new DepartmentUseCases_1.CreateDepartmentUseCase(deptRepo);
    const updateDeptUC = new DepartmentUseCases_1.UpdateDepartmentUseCase(deptRepo);
    // Feedbacks
    const listFeedbacksUC = new FeedbackUseCases_1.ListFeedbacksUseCase(feedbackRepo);
    const getFeedbackUC = new FeedbackUseCases_1.GetFeedbackByIdUseCase(feedbackRepo);
    const createFeedbackUC = new FeedbackUseCases_1.CreateFeedbackUseCase(feedbackRepo, userRepo, cultureRepo);
    const approveUC = new FeedbackUseCases_1.ApproveFeedbackUseCase(feedbackRepo, pointRepo);
    const rejectUC = new FeedbackUseCases_1.RejectFeedbackUseCase(feedbackRepo);
    // Ranking & Dashboard
    const getRankingUC = new RankingUseCases_1.GetRankingUseCase(pointRepo);
    const getDashboardUC = new RankingUseCases_1.GetDashboardOverviewUseCase(userRepo, feedbackRepo, pointRepo);
    // Culture Values
    const listCultureUC = new CultureValueUseCases_1.ListCultureValuesUseCase(cultureRepo);
    const createCultureUC = new CultureValueUseCases_1.CreateCultureValueUseCase(cultureRepo);
    const updateCultureUC = new CultureValueUseCases_1.UpdateCultureValueUseCase(cultureRepo);
    // Mural
    const listMuralUC = new MuralUseCases_1.ListMuralEventsUseCase(muralRepo);
    const listActiveMuralUC = new MuralUseCases_1.ListActiveMuralEventsUseCase(muralRepo);
    const getMuralByIdUC = new MuralUseCases_1.GetMuralEventByIdUseCase(muralRepo);
    const createMuralUC = new MuralUseCases_1.CreateMuralEventUseCase(muralRepo);
    const updateMuralUC = new MuralUseCases_1.UpdateMuralEventUseCase(muralRepo);
    const deleteMuralUC = new MuralUseCases_1.DeleteMuralEventUseCase(muralRepo);
    // Prizes
    const listPrizesUC = new PrizeUseCases_1.ListPrizesUseCase(prizeRepo);
    const getPrizeByIdUC = new PrizeUseCases_1.GetPrizeByIdUseCase(prizeRepo);
    const createPrizeUC = new PrizeUseCases_1.CreatePrizeUseCase(prizeRepo);
    const updatePrizeUC = new PrizeUseCases_1.UpdatePrizeUseCase(prizeRepo);
    const deletePrizeUC = new PrizeUseCases_1.DeletePrizeUseCase(prizeRepo);
    const redeemPrizeUC = new PrizeUseCases_1.RedeemPrizeUseCase(prizeRepo, pointRepo);
    const listRedemptionsUC = new PrizeUseCases_1.ListUserRedemptionsUseCase(prizeRepo);
    // Wallet
    const getBalanceUC = new WalletUseCases_1.GetWalletBalanceUseCase(pointRepo);
    const getHistoryUC = new WalletUseCases_1.GetWalletHistoryUseCase(pointRepo);
    // Permissions
    const listPermsUC = new PermissionUseCases_1.ListPermissionsUseCase(permissionRepo);
    const createPermUC = new PermissionUseCases_1.CreatePermissionUseCase(permissionRepo);
    const getRolePermsUC = new PermissionUseCases_1.GetRolePermissionsUseCase(permissionRepo);
    const setRolePermUC = new PermissionUseCases_1.SetRolePermissionUseCase(permissionRepo);
    const removeRolePermUC = new PermissionUseCases_1.RemoveRolePermissionUseCase(permissionRepo);
    const checkPermUC = new PermissionUseCases_1.CheckPermissionUseCase(permissionRepo);
    // Notifications
    const listNotifsUC = new NotificationUseCases_1.ListUserNotificationsUseCase(notificationRepo);
    const countUnreadUC = new NotificationUseCases_1.CountUnreadNotificationsUseCase(notificationRepo);
    const markReadUC = new NotificationUseCases_1.MarkNotificationReadUseCase(notificationRepo);
    const markAllReadUC = new NotificationUseCases_1.MarkAllNotificationsReadUseCase(notificationRepo);
    // Automation
    const enqueueAutomationUC = new AutomationUseCases_1.EnqueueAutomationEventUseCase(automationRepo);
    const processEventsUC = new AutomationUseCases_1.ProcessPendingEventsUseCase(automationRepo, automationDispatcher);
    const listAutoConfigsUC = new AutomationUseCases_1.ListAutomationConfigsUseCase(automationRepo);
    const upsertAutoConfigUC = new AutomationUseCases_1.UpsertAutomationConfigUseCase(automationRepo);
    // ── 4. Construir middlewares ────────────────────────────────────────────
    const auth = (0, auth_middleware_1.buildAuthMiddleware)(tokenService);
    const permissions = (0, permission_middleware_1.buildPermissionMiddleware)(permissionRepo);
    // ── 5. Criar e configurar servidor Fastify ──────────────────────────────
    const app = (0, fastify_1.default)({
        logger: env_1.env.NODE_ENV === "development"
            ? { transport: { target: "pino-pretty", options: { colorize: true } } }
            : true,
    });
    await app.register(cors_1.default, {
        origin: env_1.env.CORS_ORIGIN,
        credentials: true,
    });
    // Error handler global
    app.setErrorHandler(errorHandler_1.errorHandler);
    // ── 6. Registrar rotas ──────────────────────────────────────────────────
    // Rotas existentes
    app.register((0, auth_routes_1.authRoutes)(loginUC, getMeUC, auth), { prefix: "/auth" });
    app.register((0, users_routes_1.userRoutes)(listUsersUC, getUserByIdUC, createUserUC, updateUserUC, setStatusUC, deleteUserUC, auth), { prefix: "/users" });
    app.register((0, departments_routes_1.departmentRoutes)(listDeptsUC, createDeptUC, updateDeptUC, auth), { prefix: "/departments" });
    app.register((0, feedbacks_routes_1.feedbackRoutes)(listFeedbacksUC, getFeedbackUC, createFeedbackUC, approveUC, rejectUC, auth), { prefix: "/feedbacks" });
    app.register((0, ranking_routes_1.rankingRoutes)(getRankingUC, auth), { prefix: "/ranking" });
    app.register((0, ranking_routes_1.dashboardRoutes)(getDashboardUC, auth), { prefix: "/dashboard" });
    app.register((0, culture_routes_1.cultureValueRoutes)(listCultureUC, createCultureUC, updateCultureUC, auth), { prefix: "/culture-values" });
    // Novas rotas
    app.register((0, mural_routes_1.muralRoutes)(listMuralUC, listActiveMuralUC, getMuralByIdUC, createMuralUC, updateMuralUC, deleteMuralUC, auth), { prefix: "/mural" });
    app.register((0, prizes_routes_1.prizeRoutes)(listPrizesUC, getPrizeByIdUC, createPrizeUC, updatePrizeUC, deletePrizeUC, redeemPrizeUC, listRedemptionsUC, auth), { prefix: "/prizes" });
    app.register((0, wallet_routes_1.walletRoutes)(getBalanceUC, getHistoryUC, auth), { prefix: "/wallet" });
    app.register((0, permissions_routes_1.permissionRoutes)(listPermsUC, createPermUC, getRolePermsUC, setRolePermUC, removeRolePermUC, checkPermUC, auth), { prefix: "/permissions" });
    app.register((0, notifications_routes_1.notificationRoutes)(listNotifsUC, countUnreadUC, markReadUC, markAllReadUC, auth), { prefix: "/notifications" });
    app.register((0, automation_routes_1.automationRoutes)(listAutoConfigsUC, upsertAutoConfigUC, processEventsUC, auth), { prefix: "/automation" });
    app.register((0, whiteLabel_routes_1.whiteLabelRoutes)(getWhiteLabelUC, updateWhiteLabelUC, resetWhiteLabelUC, auth), { prefix: "/white-label" });
    // Health check
    app.get("/health", async () => ({ status: "ok", timestamp: new Date().toISOString() }));
    // ── 7. Start ────────────────────────────────────────────────────────────
    try {
        await app.listen({ port: env_1.env.PORT, host: "0.0.0.0" });
        console.log(`\n🚀 IbiúNET Reconhece API rodando em http://localhost:${env_1.env.PORT}\n`);
    }
    catch (err) {
        app.log.error(err);
        process.exit(1);
    }
}
bootstrap();
