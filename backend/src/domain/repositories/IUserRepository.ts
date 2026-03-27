// src/domain/repositories/IUserRepository.ts

import type { User, CreateUserInput, UpdateUserInput } from "../entities/User";

export interface PaginationOptions {
  page?: number;
  limit?: number;
}

export interface UserFilters {
  role?: string;
  departmentId?: string;
  active?: boolean;
  search?: string;
}

export interface IUserRepository {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findAll(filters?: UserFilters, pagination?: PaginationOptions): Promise<{ data: User[]; total: number }>;
  create(input: CreateUserInput): Promise<User>;
  update(id: string, input: UpdateUserInput): Promise<User>;
  updatePassword(id: string, passwordHash: string): Promise<void>;
  setActive(id: string, active: boolean): Promise<void>;
  delete(id: string): Promise<void>;
}
