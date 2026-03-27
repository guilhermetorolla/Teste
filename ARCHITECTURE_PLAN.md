# Plano de Arquitetura — Backend Reconhece v2

## Estado Atual (Análise)

### Backend Existente (`backend/`)
- **Stack:** Fastify + Prisma + PostgreSQL + TypeScript
- **Arquitetura:** Clean Architecture (domain/application/infra/http)
- **Módulos implementados:**
  - Auth (login, getMe)
  - Users (CRUD, status)
  - Departments (CRUD)
  - Feedbacks (CRUD, approve, reject)
  - Culture Values (CRUD)
  - Ranking (ranking, dashboard overview)
  - Point Transactions (CRUD)

### Entidades Prisma Existentes
- User (com roles: EMPLOYEE, LEADER, ADMIN)
- Department
- CultureValue
- Feedback (com status: PENDING, APPROVED, REJECTED)
- PointTransaction (CREDIT, DEBIT)

### Frontend
- React + Vite + TypeScript + TailwindCSS + shadcn/ui
- Usa mocks locais (localStorage) para muitos módulos
- Hooks de API existentes para departments e employees
- Stores locais: feedbackStore, moderationStore, muralStore, prizeStore, cultureStore

---

## Módulos a Criar/Expandir

### 1. Permissões (RBAC)
- **Modelo:** Permission, RolePermission
- **Roles expandidos:** ADMIN, MANAGER, LEADER, EMPLOYEE
- **Permissões por módulo:** feedbacks.create, feedbacks.approve, departments.manage, etc.
- **Middleware:** checkPermission('module.action')

### 2. Mural
- **Modelo:** MuralEvent
- **Tipos:** feedback_approved, achievement, announcement, custom
- **Endpoints:** CRUD + listagem pública para TV/display

### 3. Aprovações/Moderação
- Já parcialmente implementado no Feedback (approve/reject)
- Expandir para: ModerationLog (histórico de ações de moderação)

### 4. Carteira/Coins
- Expandir PointTransaction para Wallet concept
- Endpoints: saldo, extrato, transferência (resgatar prêmios)

### 5. Prêmios/Ranking
- **Modelo:** Prize, PrizeRedemption
- **Endpoints:** CRUD prêmios, resgatar prêmio, histórico

### 6. Automações (preparação)
- **Modelo:** AutomationEvent, AutomationConfig
- **Service:** AutomationDispatcher (interface)
- **Pontos de integração:** feedback aprovado → disparo, mural → disparo

### 7. Notificações (preparação)
- **Modelo:** Notification
- **Service:** NotificationService (interface)

---

## Estrutura de Pastas Final

```
backend/
├── prisma/
│   ├── schema.prisma          (expandido)
│   ├── migrations/
│   └── seed.ts                (expandido)
├── src/
│   ├── domain/
│   │   ├── entities/
│   │   │   ├── User.ts
│   │   │   ├── Department.ts
│   │   │   ├── Feedback.ts
│   │   │   ├── CultureValue.ts
│   │   │   ├── PointTransaction.ts
│   │   │   ├── Permission.ts          ← NOVO
│   │   │   ├── MuralEvent.ts          ← NOVO
│   │   │   ├── Prize.ts               ← NOVO
│   │   │   ├── PrizeRedemption.ts     ← NOVO
│   │   │   ├── AutomationEvent.ts     ← NOVO
│   │   │   ├── AutomationConfig.ts    ← NOVO
│   │   │   └── Notification.ts        ← NOVO
│   │   ├── repositories/
│   │   │   ├── (existentes)
│   │   │   ├── IPermissionRepository.ts    ← NOVO
│   │   │   ├── IMuralEventRepository.ts    ← NOVO
│   │   │   ├── IPrizeRepository.ts         ← NOVO
│   │   │   ├── IAutomationRepository.ts    ← NOVO
│   │   │   └── INotificationRepository.ts  ← NOVO
│   │   └── services/
│   │       ├── (existentes)
│   │       ├── IAutomationDispatcher.ts    ← NOVO
│   │       └── INotificationService.ts     ← NOVO
│   ├── application/
│   │   └── use-cases/
│   │       ├── (existentes)
│   │       ├── mural/                ← NOVO
│   │       ├── prizes/               ← NOVO
│   │       ├── wallet/               ← NOVO
│   │       ├── permissions/          ← NOVO
│   │       └── automation/           ← NOVO
│   ├── infra/
│   │   ├── auth/
│   │   ├── config/
│   │   ├── database/prisma/
│   │   │   ├── (existentes)
│   │   │   ├── PrismaPermissionRepository.ts    ← NOVO
│   │   │   ├── PrismaMuralEventRepository.ts    ← NOVO
│   │   │   ├── PrismaPrizeRepository.ts         ← NOVO
│   │   │   └── PrismaNotificationRepository.ts  ← NOVO
│   │   └── automation/
│   │       └── AutomationDispatcher.ts          ← NOVO
│   ├── http/
│   │   ├── middlewares/
│   │   │   ├── auth.middleware.ts
│   │   │   ├── errorHandler.ts
│   │   │   └── permission.middleware.ts  ← NOVO
│   │   └── routes/
│   │       ├── (existentes)
│   │       ├── mural.routes.ts          ← NOVO
│   │       ├── prizes.routes.ts         ← NOVO
│   │       ├── wallet.routes.ts         ← NOVO
│   │       ├── permissions.routes.ts    ← NOVO
│   │       └── automation.routes.ts     ← NOVO
│   ├── shared/
│   │   ├── errors/
│   │   └── utils/
│   └── main.ts (expandido)
```
