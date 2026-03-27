import type { IUserRepository } from "@domain/repositories/IUserRepository";
import type { IPasswordHasher } from "@domain/services/IPasswordHasher";
import type { ITokenService } from "@domain/services/ITokenService";
import { UnauthorizedError } from "@shared/errors/AppError";

interface LoginInput {
  email: string;
  password: string;
}

interface LoginOutput {
  token: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    departmentId: string | null;
    avatarUrl: string | null;
  };
}

export class LoginUseCase {
  constructor(
    private userRepo: IUserRepository,
    private hasher: IPasswordHasher,
    private tokenService: ITokenService
  ) {}

  async execute({ email, password }: LoginInput): Promise<LoginOutput> {
    const user = await this.userRepo.findByEmail(email);

    if (!user) throw new UnauthorizedError("Credenciais inválidas.");
    if (!user.active) throw new UnauthorizedError("Usuário inativo. Contate o administrador.");

    const valid = await this.hasher.compare(password, user.passwordHash);
    if (!valid) throw new UnauthorizedError("Credenciais inválidas.");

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
