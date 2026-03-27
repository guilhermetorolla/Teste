import type { IUserRepository, UserFilters } from "@domain/repositories/IUserRepository";
import type { IPasswordHasher } from "@domain/services/IPasswordHasher";
import { ConflictError, NotFoundError } from "@shared/errors/AppError";
import { paginate, parsePagination } from "@shared/utils/pagination";

// ─── List Users ───────────────────────────────────────────────────────────────

export class ListUsersUseCase {
  constructor(private userRepo: IUserRepository) {}

  async execute(filters: UserFilters, query: Record<string, unknown>) {
    const { page, limit, skip } = parsePagination(query);
    const { data, total } = await this.userRepo.findAll(filters, { page, limit });
    return paginate(
      data.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        departmentId: u.departmentId,
        avatarUrl: u.avatarUrl,
        active: u.active,
        createdAt: u.createdAt,
      })),
      total,
      page,
      limit
    );
  }
}

// ─── Get User By ID ───────────────────────────────────────────────────────────

export class GetUserByIdUseCase {
  constructor(private userRepo: IUserRepository) {}

  async execute(id: string) {
    const user = await this.userRepo.findById(id);
    if (!user) throw new NotFoundError("Usuário");
    return user;
  }
}

// ─── Create User ──────────────────────────────────────────────────────────────

interface CreateUserInput {
  name: string;
  email: string;
  password: string;
  role?: "EMPLOYEE" | "LEADER" | "ADMIN";
  departmentId?: string;
  avatarUrl?: string;
}

export class CreateUserUseCase {
  constructor(
    private userRepo: IUserRepository,
    private hasher: IPasswordHasher
  ) {}

  async execute(input: CreateUserInput) {
    const existing = await this.userRepo.findByEmail(input.email);
    if (existing) throw new ConflictError("E-mail já cadastrado.");

    const passwordHash = await this.hasher.hash(input.password);

    const user = await this.userRepo.create({
      name: input.name,
      email: input.email,
      passwordHash,
      role: input.role ?? "EMPLOYEE",
      departmentId: input.departmentId ?? null,
      avatarUrl: input.avatarUrl ?? null,
      active: true,
    });

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      departmentId: user.departmentId,
      avatarUrl: user.avatarUrl,
      active: user.active,
      createdAt: user.createdAt,
    };
  }
}

// ─── Update User ──────────────────────────────────────────────────────────────

interface UpdateUserInput {
  name?: string;
  role?: "EMPLOYEE" | "LEADER" | "ADMIN";
  departmentId?: string;
  avatarUrl?: string;
}

export class UpdateUserUseCase {
  constructor(private userRepo: IUserRepository) {}

  async execute(id: string, input: UpdateUserInput) {
    const user = await this.userRepo.findById(id);
    if (!user) throw new NotFoundError("Usuário");
    return this.userRepo.update(id, input);
  }
}

// ─── Set User Status ──────────────────────────────────────────────────────────

export class SetUserStatusUseCase {
  constructor(private userRepo: IUserRepository) {}

  async execute(id: string, active: boolean) {
    const user = await this.userRepo.findById(id);
    if (!user) throw new NotFoundError("Usuário");
    await this.userRepo.setActive(id, active);
    return { id, active };
  }
}

// ─── Delete User ──────────────────────────────────────────────────────────────

export class DeleteUserUseCase {
  constructor(private userRepo: IUserRepository) {}

  async execute(id: string) {
    const user = await this.userRepo.findById(id);
    if (!user) throw new NotFoundError("Usuário");
    await this.userRepo.delete(id);
    return { id, deleted: true };
  }
}
