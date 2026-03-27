"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LoginUseCase = void 0;
const AppError_1 = require("../../../shared/errors/AppError");
class LoginUseCase {
    userRepo;
    hasher;
    tokenService;
    constructor(userRepo, hasher, tokenService) {
        this.userRepo = userRepo;
        this.hasher = hasher;
        this.tokenService = tokenService;
    }
    async execute({ email, password }) {
        const user = await this.userRepo.findByEmail(email);
        if (!user)
            throw new AppError_1.UnauthorizedError("Credenciais inválidas.");
        if (!user.active)
            throw new AppError_1.UnauthorizedError("Usuário inativo. Contate o administrador.");
        const valid = await this.hasher.compare(password, user.passwordHash);
        if (!valid)
            throw new AppError_1.UnauthorizedError("Credenciais inválidas.");
        const token = this.tokenService.sign({
            sub: user.id,
            email: user.email,
            role: user.role,
            name: user.name,
        });
        return {
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                departmentId: user.departmentId,
                avatarUrl: user.avatarUrl,
            },
        };
    }
}
exports.LoginUseCase = LoginUseCase;
