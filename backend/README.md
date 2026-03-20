# IbiúNET Reconhece — API Backend

Backend da plataforma de reconhecimento e engajamento, construído com **Clean Architecture** para máximo desacoplamento entre regra de negócio e infraestrutura.

---

## Stack

| Tecnologia | Papel |
|---|---|
| Node.js + TypeScript | Runtime e tipagem |
| Fastify | Servidor HTTP |
| Zod | Validação de entrada |
| Prisma | ORM (adapter inicial) |
| PostgreSQL | Banco de dados (adapter inicial) |
| bcryptjs | Hash de senhas (adapter inicial) |
| JWT (jsonwebtoken) | Tokens de autenticação (adapter inicial) |

---

## Como rodar

### Pré-requisitos
- Node.js 18+
- PostgreSQL rodando localmente (ou Docker)

### 1. Instalar dependências
```bash
npm install
```

### 2. Configurar variáveis de ambiente
```bash
cp .env.example .env
# Edite .env com suas configurações
```

### 3. Criar banco e rodar migrations
```bash
npm run db:migrate
```

### 4. Popular com dados iniciais
```bash
npm run db:seed
```

### 5. Iniciar servidor em desenvolvimento
```bash
npm run dev
# API disponível em http://localhost:3333
```

### Docker (opcional)
```bash
# Subir só o PostgreSQL
docker run --name ibiunet-db \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=ibiunet_reconhece \
  -p 5432:5432 -d postgres:15
```

---

## Endpoints

### Auth
| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| POST | `/auth/login` | Público | Login com e-mail e senha |
| GET | `/auth/me` | Autenticado | Dados do usuário atual |

### Usuários
| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| GET | `/users` | Autenticado | Lista usuários (com filtros e paginação) |
| GET | `/users/:id` | Autenticado | Busca usuário por ID |
| POST | `/users` | Admin | Cria novo usuário |
| PUT | `/users/:id` | Admin | Atualiza usuário |
| PATCH | `/users/:id/status` | Admin | Ativa/desativa usuário |

### Departamentos
| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| GET | `/departments` | Autenticado | Lista todos os departamentos |
| POST | `/departments` | Admin | Cria departamento |
| PUT | `/departments/:id` | Admin | Atualiza departamento |

### Feedbacks
| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| GET | `/feedbacks` | Autenticado | Lista feedbacks (filtros: status, senderId, receiverId) |
| GET | `/feedbacks/:id` | Autenticado | Busca feedback por ID |
| POST | `/feedbacks` | Autenticado | Cria novo reconhecimento |
| PATCH | `/feedbacks/:id/approve` | Líder, Admin | Aprova feedback e gera pontos |
| PATCH | `/feedbacks/:id/reject` | Líder, Admin | Rejeita feedback |

### Ranking e Dashboard
| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| GET | `/ranking` | Autenticado | Ranking de pontos |
| GET | `/dashboard/overview` | Autenticado | KPIs gerais |

### Valores Culturais
| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| GET | `/culture-values` | Autenticado | Lista valores ativos |
| POST | `/culture-values` | Admin | Cria valor cultural |
| PUT | `/culture-values/:id` | Admin | Atualiza valor cultural |

---

## Arquitetura

```
src/
├── domain/                    # Regra de negócio pura — zero dependências externas
│   ├── entities/              # User, Department, Feedback, CultureValue, PointTransaction
│   ├── repositories/          # Interfaces: IUserRepository, IFeedbackRepository...
│   └── services/              # Interfaces: IPasswordHasher, ITokenService
│
├── application/               # Casos de uso — dependem só do domain/
│   └── use-cases/
│       ├── auth/              # LoginUseCase, GetMeUseCase
│       ├── users/             # ListUsers, CreateUser, UpdateUser, SetStatus
│       ├── departments/       # ListDepartments, CreateDepartment, UpdateDepartment
│       ├── feedbacks/         # CreateFeedback, ApproveFeedback, RejectFeedback
│       ├── ranking/           # GetRanking, GetDashboardOverview
│       └── culture/           # ListCultureValues, CreateCultureValue
│
├── infra/                     # Implementações concretas (trocáveis)
│   ├── database/prisma/       # PrismaUserRepository, PrismaFeedbackRepository...
│   ├── auth/                  # BcryptPasswordHasher, JwtTokenService
│   └── config/                # env.ts (validação de variáveis de ambiente)
│
├── http/                      # Camada HTTP
│   ├── middlewares/           # auth.middleware.ts, errorHandler.ts
│   └── routes/                # auth, users, feedbacks, departments, ranking, culture
│
├── shared/                    # Utilitários compartilhados
│   ├── errors/                # AppError e subclasses (NotFound, Unauthorized...)
│   └── utils/                 # pagination.ts
│
└── main.ts                    # Entry point — wiring de todas as dependências
```

---

## Pontos de extensão

### Trocar o banco de dados

Crie um novo adapter implementando as interfaces de repositório:

```typescript
// src/infra/database/supabase/SupabaseUserRepository.ts
import type { IUserRepository } from "@domain/repositories/IUserRepository";

export class SupabaseUserRepository implements IUserRepository {
  constructor(private client: SupabaseClient) {}

  async findByEmail(email: string) {
    const { data } = await this.client.from("users").select("*").eq("email", email).single();
    return data;
  }
  // ... implementar os demais métodos
}
```

Em `main.ts`, troque a linha:
```typescript
// Antes:
const userRepo = new PrismaUserRepository();

// Depois:
const userRepo = new SupabaseUserRepository(supabaseClient);
```

Nenhum use case, controller ou rota precisa ser alterado.

### Trocar a autenticação

```typescript
// src/infra/auth/SupabaseTokenService.ts
import type { ITokenService, TokenPayload } from "@domain/services/ITokenService";

export class SupabaseTokenService implements ITokenService {
  sign(payload: TokenPayload): string {
    // supabase.auth.signIn() e retornar o access_token
  }
  verify(token: string): TokenPayload {
    // supabase.auth.getUser(token) e mapear para TokenPayload
  }
}
```

Em `main.ts`:
```typescript
// Antes:
const tokenService = new JwtTokenService();

// Depois:
const tokenService = new SupabaseTokenService(supabaseClient);
```

### Checklist de migração de provider

Para trocar banco de dados:
- [ ] Criar `src/infra/database/{provider}/` com um arquivo por repositório
- [ ] Cada arquivo implementa a interface correspondente de `@domain/repositories/`
- [ ] Substituir instâncias em `main.ts`
- [ ] Remover dependência antiga do `package.json`

Para trocar autenticação:
- [ ] Criar `src/infra/auth/{Provider}PasswordHasher.ts` implementando `IPasswordHasher`
- [ ] Criar `src/infra/auth/{Provider}TokenService.ts` implementando `ITokenService`
- [ ] Substituir instâncias em `main.ts`
- [ ] Ajustar o middleware `authenticate` em `auth.middleware.ts` se o formato do token mudar

---

## Regras de negócio implementadas

- Usuário inativo não pode fazer login
- Colaborador não pode reconhecer a si mesmo
- Feedback começa sempre com status `PENDING`
- Aprovação gera transação de pontos (`CREDIT`) para o destinatário
- Rejeição não gera pontos
- Não é possível aprovar/rejeitar um feedback já processado (dupla aprovação bloqueada)
- O remetente não pode aprovar o próprio feedback enviado
- Ranking calculado com base nas transações de pontos (agrupamento por `userId`)
- Apenas Líderes e Admins podem aprovar/rejeitar
- Apenas Admins podem criar/editar usuários, departamentos e valores culturais

---

## Credenciais do seed

| Role | E-mail | Senha |
|---|---|---|
| Admin | admin@empresa.com | admin123 |
| Líder | lucas.almeida@empresa.com | lider123 |
| Líder | juliana.mendes@empresa.com | lider123 |
| Colaborador | ana.costa@empresa.com | senha123 |
| Colaborador | carlos.silva@empresa.com | senha123 |
| Colaborador | (demais) | senha123 |
