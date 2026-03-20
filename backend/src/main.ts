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

// ── Infra: serviços de auth ────────────────────────────────────────────────
import { BcryptPasswordHasher } from "@infra/auth/BcryptPasswordHasher";
import { JwtTokenService } from "@infra/auth/JwtTokenService";

// ── Application: use cases ────────────────────────────────────────────────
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

// ── HTTP: middlewares e rotas ──────────────────────────────────────────────
import { buildAuthMiddleware } from "@http/middlewares/auth.middleware";
import { errorHandler } from "@http/middlewares/errorHandler";
import { authRoutes } from "@http/routes/auth.routes";
import { userRoutes } from "@http/routes/users.routes";
import { feedbackRoutes } from "@http/routes/feedbacks.routes";
import { departmentRoutes } from "@http/routes/departments.routes";
import { rankingRoutes, dashboardRoutes } from "@http/routes/ranking.routes";
import { cultureValueRoutes } from "@http/routes/culture.routes";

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

  const userRepo = new PrismaUserRepository();
  const deptRepo = new PrismaDepartmentRepository();
  const feedbackRepo = new PrismaFeedbackRepository();
  const cultureRepo = new PrismaCultureValueRepository();
  const pointRepo = new PrismaPointTransactionRepository();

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

  const hasher = new BcryptPasswordHasher();
  const tokenService = new JwtTokenService();

  // ── 3. Instanciar use cases (injeção de dependências manual) ────────────
  const loginUC = new LoginUseCase(userRepo, hasher, tokenService);
  const getMeUC = new GetMeUseCase(userRepo);

  const listUsersUC = new ListUsersUseCase(userRepo);
  const getUserByIdUC = new GetUserByIdUseCase(userRepo);
  const createUserUC = new CreateUserUseCase(userRepo, hasher);
  const updateUserUC = new UpdateUserUseCase(userRepo);
  const setStatusUC = new SetUserStatusUseCase(userRepo);

  const listDeptsUC = new ListDepartmentsUseCase(deptRepo);
  const createDeptUC = new CreateDepartmentUseCase(deptRepo);
  const updateDeptUC = new UpdateDepartmentUseCase(deptRepo);

  const listFeedbacksUC = new ListFeedbacksUseCase(feedbackRepo);
  const getFeedbackUC = new GetFeedbackByIdUseCase(feedbackRepo);
  const createFeedbackUC = new CreateFeedbackUseCase(feedbackRepo, userRepo, cultureRepo);
  const approveUC = new ApproveFeedbackUseCase(feedbackRepo, pointRepo);
  const rejectUC = new RejectFeedbackUseCase(feedbackRepo);

  const getRankingUC = new GetRankingUseCase(pointRepo);
  const getDashboardUC = new GetDashboardOverviewUseCase(userRepo, feedbackRepo, pointRepo);

  const listCultureUC = new ListCultureValuesUseCase(cultureRepo);
  const createCultureUC = new CreateCultureValueUseCase(cultureRepo);
  const updateCultureUC = new UpdateCultureValueUseCase(cultureRepo);

  // ── 4. Construir middleware de auth ─────────────────────────────────────
  const auth = buildAuthMiddleware(tokenService);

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
  app.register(authRoutes(loginUC, getMeUC, auth), { prefix: "/auth" });
  app.register(userRoutes(listUsersUC, getUserByIdUC, createUserUC, updateUserUC, setStatusUC, auth), { prefix: "/users" });
  app.register(departmentRoutes(listDeptsUC, createDeptUC, updateDeptUC, auth), { prefix: "/departments" });
  app.register(feedbackRoutes(listFeedbacksUC, getFeedbackUC, createFeedbackUC, approveUC, rejectUC, auth), { prefix: "/feedbacks" });
  app.register(rankingRoutes(getRankingUC, auth), { prefix: "/ranking" });
  app.register(dashboardRoutes(getDashboardUC, auth), { prefix: "/dashboard" });
  app.register(cultureValueRoutes(listCultureUC, createCultureUC, updateCultureUC, auth), { prefix: "/culture-values" });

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
