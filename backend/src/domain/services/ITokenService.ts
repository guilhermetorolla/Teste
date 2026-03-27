// src/domain/services/ITokenService.ts

import type { UserRole } from "../entities/User";

export interface TokenPayload {
  sub: string;       // userId
  email: string;
  role: UserRole;
  name: string;
}

/**
 * Contrato para geração e verificação de tokens.
 * Implementação padrão: JWT (infra/auth/JwtTokenService.ts)
 * Alternativas: Supabase Auth, Firebase Auth, Auth0, Clerk
 */
export interface ITokenService {
  sign(payload: TokenPayload): string;
  verify(token: string): TokenPayload;
}
