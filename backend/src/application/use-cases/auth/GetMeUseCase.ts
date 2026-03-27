import type { IUserRepository } from "@domain/repositories/IUserRepository";
import { NotFoundError, UnauthorizedError } from "@shared/errors/AppError";

export class GetMeUseCase {
  constructor(private userRepo: IUserRepository) {}

  async execute(userId: string) {
    const user = await this.userRepo.findById(userId);
    if (!user) throw new NotFoundError("Usuário");
    if (!user.active) throw new UnauthorizedError("Usuário inativo.");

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
