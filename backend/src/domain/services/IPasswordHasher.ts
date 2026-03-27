// src/domain/services/IPasswordHasher.ts

/**
 * Contrato para hash de senhas.
 * Implementação padrão: bcrypt (infra/auth/BcryptPasswordHasher.ts)
 * Alternativa: argon2, scrypt, ou delegação para Supabase/Auth0
 */
export interface IPasswordHasher {
  hash(plain: string): Promise<string>;
  compare(plain: string, hash: string): Promise<boolean>;
}
