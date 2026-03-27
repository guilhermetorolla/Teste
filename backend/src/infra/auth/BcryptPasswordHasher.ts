// src/infra/auth/BcryptPasswordHasher.ts

import bcrypt from "bcryptjs";
import type { IPasswordHasher } from "@domain/services/IPasswordHasher";

/**
 * Implementação com bcrypt.
 *
 * Para trocar por Argon2:
 *   npm install argon2
 *   Implemente IPasswordHasher usando argon2.hash() e argon2.verify()
 *   Troque o binding em main.ts — nenhum use case muda.
 *
 * Para delegar ao Supabase/Auth0:
 *   Implemente IPasswordHasher como no-op (hash retorna o token do provider,
 *   compare delega para o SDK do provider).
 */
export class BcryptPasswordHasher implements IPasswordHasher {
  private readonly SALT_ROUNDS = 10;

  async hash(plain: string): Promise<string> {
    return bcrypt.hash(plain, this.SALT_ROUNDS);
  }

  async compare(plain: string, hash: string): Promise<boolean> {
    return bcrypt.compare(plain, hash);
  }
}
