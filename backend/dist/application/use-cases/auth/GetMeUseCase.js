"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetMeUseCase = void 0;
const AppError_1 = require("../../../shared/errors/AppError");
class GetMeUseCase {
    userRepo;
    constructor(userRepo) {
        this.userRepo = userRepo;
    }
    async execute(userId) {
        const user = await this.userRepo.findById(userId);
        if (!user)
            throw new AppError_1.NotFoundError("Usuário");
        if (!user.active)
            throw new AppError_1.UnauthorizedError("Usuário inativo.");
        return {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            departmentId: user.departmentId,
            avatarUrl: user.avatarUrl,
            createdAt: user.createdAt,
        };
    }
}
exports.GetMeUseCase = GetMeUseCase;
