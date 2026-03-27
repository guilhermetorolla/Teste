"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DeleteUserUseCase = exports.SetUserStatusUseCase = exports.UpdateUserUseCase = exports.CreateUserUseCase = exports.GetUserByIdUseCase = exports.ListUsersUseCase = void 0;
const AppError_1 = require("@shared/errors/AppError");
const pagination_1 = require("@shared/utils/pagination");
// ─── List Users ───────────────────────────────────────────────────────────────
class ListUsersUseCase {
    userRepo;
    constructor(userRepo) {
        this.userRepo = userRepo;
    }
    async execute(filters, query) {
        const { page, limit, skip } = (0, pagination_1.parsePagination)(query);
        const { data, total } = await this.userRepo.findAll(filters, { page, limit });
        return (0, pagination_1.paginate)(data.map((u) => ({
            id: u.id,
            name: u.name,
            email: u.email,
            role: u.role,
            departmentId: u.departmentId,
            avatarUrl: u.avatarUrl,
            active: u.active,
            createdAt: u.createdAt,
        })), total, page, limit);
    }
}
exports.ListUsersUseCase = ListUsersUseCase;
// ─── Get User By ID ───────────────────────────────────────────────────────────
class GetUserByIdUseCase {
    userRepo;
    constructor(userRepo) {
        this.userRepo = userRepo;
    }
    async execute(id) {
        const user = await this.userRepo.findById(id);
        if (!user)
            throw new AppError_1.NotFoundError("Usuário");
        return user;
    }
}
exports.GetUserByIdUseCase = GetUserByIdUseCase;
class CreateUserUseCase {
    userRepo;
    hasher;
    constructor(userRepo, hasher) {
        this.userRepo = userRepo;
        this.hasher = hasher;
    }
    async execute(input) {
        const existing = await this.userRepo.findByEmail(input.email);
        if (existing)
            throw new AppError_1.ConflictError("E-mail já cadastrado.");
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
exports.CreateUserUseCase = CreateUserUseCase;
class UpdateUserUseCase {
    userRepo;
    constructor(userRepo) {
        this.userRepo = userRepo;
    }
    async execute(id, input) {
        const user = await this.userRepo.findById(id);
        if (!user)
            throw new AppError_1.NotFoundError("Usuário");
        return this.userRepo.update(id, input);
    }
}
exports.UpdateUserUseCase = UpdateUserUseCase;
// ─── Set User Status ──────────────────────────────────────────────────────────
class SetUserStatusUseCase {
    userRepo;
    constructor(userRepo) {
        this.userRepo = userRepo;
    }
    async execute(id, active) {
        const user = await this.userRepo.findById(id);
        if (!user)
            throw new AppError_1.NotFoundError("Usuário");
        await this.userRepo.setActive(id, active);
        return { id, active };
    }
}
exports.SetUserStatusUseCase = SetUserStatusUseCase;
// ─── Delete User ──────────────────────────────────────────────────────────────
class DeleteUserUseCase {
    userRepo;
    constructor(userRepo) {
        this.userRepo = userRepo;
    }
    async execute(id) {
        const user = await this.userRepo.findById(id);
        if (!user)
            throw new AppError_1.NotFoundError("Usuário");
        await this.userRepo.delete(id);
        return { id, deleted: true };
    }
}
exports.DeleteUserUseCase = DeleteUserUseCase;
