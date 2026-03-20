"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const fastify_1 = __importDefault(require("fastify"));
const cors_1 = __importDefault(require("@fastify/cors"));
const env_1 = require("./infra/config/env");
// ── Infra: repositórios Prisma ─────────────────────────────────────────────
const PrismaUserRepository_1 = require("./infra/database/prisma/PrismaUserRepository");
const PrismaDepartmentRepository_1 = require("./infra/database/prisma/PrismaDepartmentRepository");
const PrismaFeedbackRepository_1 = require("./infra/database/prisma/PrismaFeedbackRepository");
const PrismaCultureValueRepository_1 = require("./infra/database/prisma/PrismaCultureValueRepository");
const PrismaPointTransactionRepository_1 = require("./infra/database/prisma/PrismaPointTransactionRepository");
// ── Infra: serviços de auth ────────────────────────────────────────────────
const BcryptPasswordHasher_1 = require("./infra/auth/BcryptPasswordHasher");
const JwtTokenService_1 = require("./infra/auth/JwtTokenService");
// ── Application: use cases ────────────────────────────────────────────────
const LoginUseCase_1 = require("./application/use-cases/auth/LoginUseCase");
const GetMeUseCase_1 = require("./application/use-cases/auth/GetMeUseCase");
const UserUseCases_1 = require("./application/use-cases/users/UserUseCases");
const DepartmentUseCases_1 = require("./application/use-cases/departments/DepartmentUseCases");
const FeedbackUseCases_1 = require("./application/use-cases/feedbacks/FeedbackUseCases");
const RankingUseCases_1 = require("./application/use-cases/ranking/RankingUseCases");
const CultureValueUseCases_1 = require("./application/use-cases/culture/CultureValueUseCases");
// ── HTTP: middlewares e rotas ──────────────────────────────────────────────
const auth_middleware_1 = require("./http/middlewares/auth.middleware");
const errorHandler_1 = require("./http/middlewares/errorHandler");
const auth_routes_1 = require("./http/routes/auth.routes");
const users_routes_1 = require("./http/routes/users.routes");
const feedbacks_routes_1 = require("./http/routes/feedbacks.routes");
const departments_routes_1 = require("./http/routes/departments.routes");
const ranking_routes_1 = require("./http/routes/ranking.routes");
const culture_routes_1 = require("./http/routes/culture.routes");
async function bootstrap() {
    // ── 1. Instanciar repositórios ──────────────────────────────────────────
    //
    // ✅ PONTO DE EXTENSÃO — BANCO DE DADOS
    // Para trocar o banco, basta criar novos adaptadores e substituir aqui.
    //
    // Exemplo com Supabase (usando @supabase/supabase-js):
    //   import { SupabaseUserRepository } from "@infra/database/supabase/SupabaseUserRepository"
    //   const userRepo = new SupabaseUserRepository(supabaseClient)
    //
    // Exemplo com MongoDB (usando mongoose):
    //   import { MongoUserRepository } from "@infra/database/mongo/MongoUserRepository"
    //   const userRepo = new MongoUserRepository()
    //
    // Nenhum use case, controller ou rota precisa ser alterado.
    const userRepo = new PrismaUserRepository_1.PrismaUserRepository();
    const deptRepo = new PrismaDepartmentRepository_1.PrismaDepartmentRepository();
    const feedbackRepo = new PrismaFeedbackRepository_1.PrismaFeedbackRepository();
    const cultureRepo = new PrismaCultureValueRepository_1.PrismaCultureValueRepository();
    const pointRepo = new PrismaPointTransactionRepository_1.PrismaPointTransactionRepository();
    // ── 2. Instanciar serviços de auth ──────────────────────────────────────
    //
    // ✅ PONTO DE EXTENSÃO — AUTENTICAÇÃO
    // Para trocar o provider de auth, substitua apenas os adaptadores abaixo.
    //
    // Exemplo com Supabase Auth:
    //   import { SupabasePasswordHasher } from "@infra/auth/SupabasePasswordHasher"
    //   import { SupabaseTokenService } from "@infra/auth/SupabaseTokenService"
    //   const hasher = new SupabasePasswordHasher(supabaseClient)
    //   const tokenService = new SupabaseTokenService(supabaseClient)
    //
    // Exemplo com Auth0:
    //   import { Auth0TokenService } from "@infra/auth/Auth0TokenService"
    //   const tokenService = new Auth0TokenService({ domain, clientId, clientSecret })
    //
    // Nenhum use case, controller ou rota precisa ser alterado.
    const hasher = new BcryptPasswordHasher_1.BcryptPasswordHasher();
    const tokenService = new JwtTokenService_1.JwtTokenService();
    // ── 3. Instanciar use cases (injeção de dependências manual) ────────────
    const loginUC = new LoginUseCase_1.LoginUseCase(userRepo, hasher, tokenService);
    const getMeUC = new GetMeUseCase_1.GetMeUseCase(userRepo);
    const listUsersUC = new UserUseCases_1.ListUsersUseCase(userRepo);
    const getUserByIdUC = new UserUseCases_1.GetUserByIdUseCase(userRepo);
    const createUserUC = new UserUseCases_1.CreateUserUseCase(userRepo, hasher);
    const updateUserUC = new UserUseCases_1.UpdateUserUseCase(userRepo);
    const setStatusUC = new UserUseCases_1.SetUserStatusUseCase(userRepo);
    const listDeptsUC = new DepartmentUseCases_1.ListDepartmentsUseCase(deptRepo);
    const createDeptUC = new DepartmentUseCases_1.CreateDepartmentUseCase(deptRepo);
    const updateDeptUC = new DepartmentUseCases_1.UpdateDepartmentUseCase(deptRepo);
    const listFeedbacksUC = new FeedbackUseCases_1.ListFeedbacksUseCase(feedbackRepo);
    const getFeedbackUC = new FeedbackUseCases_1.GetFeedbackByIdUseCase(feedbackRepo);
    const createFeedbackUC = new FeedbackUseCases_1.CreateFeedbackUseCase(feedbackRepo, userRepo, cultureRepo);
    const approveUC = new FeedbackUseCases_1.ApproveFeedbackUseCase(feedbackRepo, pointRepo);
    const rejectUC = new FeedbackUseCases_1.RejectFeedbackUseCase(feedbackRepo);
    const getRankingUC = new RankingUseCases_1.GetRankingUseCase(pointRepo);
    const getDashboardUC = new RankingUseCases_1.GetDashboardOverviewUseCase(userRepo, feedbackRepo, pointRepo);
    const listCultureUC = new CultureValueUseCases_1.ListCultureValuesUseCase(cultureRepo);
    const createCultureUC = new CultureValueUseCases_1.CreateCultureValueUseCase(cultureRepo);
    const updateCultureUC = new CultureValueUseCases_1.UpdateCultureValueUseCase(cultureRepo);
    // ── 4. Construir middleware de auth ─────────────────────────────────────
    const auth = (0, auth_middleware_1.buildAuthMiddleware)(tokenService);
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
    app.register((0, auth_routes_1.authRoutes)(loginUC, getMeUC, auth), { prefix: "/auth" });
    app.register((0, users_routes_1.userRoutes)(listUsersUC, getUserByIdUC, createUserUC, updateUserUC, setStatusUC, auth), { prefix: "/users" });
    app.register((0, departments_routes_1.departmentRoutes)(listDeptsUC, createDeptUC, updateDeptUC, auth), { prefix: "/departments" });
    app.register((0, feedbacks_routes_1.feedbackRoutes)(listFeedbacksUC, getFeedbackUC, createFeedbackUC, approveUC, rejectUC, auth), { prefix: "/feedbacks" });
    app.register((0, ranking_routes_1.rankingRoutes)(getRankingUC, auth), { prefix: "/ranking" });
    app.register((0, ranking_routes_1.dashboardRoutes)(getDashboardUC, auth), { prefix: "/dashboard" });
    app.register((0, culture_routes_1.cultureValueRoutes)(listCultureUC, createCultureUC, updateCultureUC, auth), { prefix: "/culture-values" });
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
