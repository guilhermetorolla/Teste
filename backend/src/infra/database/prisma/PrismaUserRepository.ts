import type { IUserRepository, UserFilters, PaginationOptions } from "@domain/repositories/IUserRepository";
import type { User, CreateUserInput, UpdateUserInput } from "@domain/entities/User";
import { prisma } from "./client";

export class PrismaUserRepository implements IUserRepository {
  async findById(id: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { id } }) as Promise<User | null>;
  }

  async findByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { email } }) as Promise<User | null>;
  }

  async findAll(filters: UserFilters = {}, pagination: PaginationOptions = {}) {
    const { page = 1, limit = 20 } = pagination;
    const skip = (page - 1) * limit;

    const where = {
      ...(filters.active !== undefined && { active: filters.active }),
      ...(filters.role && { role: filters.role as any }),
      ...(filters.departmentId && { departmentId: filters.departmentId }),
      ...(filters.search && {
        OR: [
          { name: { contains: filters.search, mode: "insensitive" as const } },
          { email: { contains: filters.search, mode: "insensitive" as const } },
        ],
      }),
    };

    const [data, total] = await Promise.all([
      prisma.user.findMany({ where, skip, take: limit, orderBy: { name: "asc" } }),
      prisma.user.count({ where }),
    ]);

    return { data: data as User[], total };
  }

  async create(input: CreateUserInput): Promise<User> {
    return prisma.user.create({ data: input }) as Promise<User>;
  }

  async update(id: string, input: UpdateUserInput): Promise<User> {
    return prisma.user.update({ where: { id }, data: input }) as Promise<User>;
  }

  async updatePassword(id: string, passwordHash: string): Promise<void> {
    await prisma.user.update({ where: { id }, data: { passwordHash } });
  }

  async setActive(id: string, active: boolean): Promise<void> {
    await prisma.user.update({ where: { id }, data: { active } });
  }

  async delete(id: string): Promise<void> {
    await prisma.user.delete({ where: { id } });
  }
}
