import jwt from "jsonwebtoken";
import type { ITokenService, TokenPayload } from "@domain/services/ITokenService";
import { UnauthorizedError } from "@shared/errors/AppError";
import { env } from "@infra/config/env";

/**
 * Implementação com jsonwebtoken.
 *
 * Para trocar por Supabase Auth:
 *   - Remova este arquivo
 *   - Crie SupabaseTokenService implements ITokenService
 *   - sign() → supabase.auth.signIn() e retorna o access_token
 *   - verify() → supabase.auth.getUser(token) e mapeia para TokenPayload
 *   - Troque o binding em main.ts — nenhum use case ou controller muda.
 *
 * Para Auth0 / Clerk: mesma lógica — adapte o SDK atrás da interface.
 */
export class JwtTokenService implements ITokenService {
  sign(payload: TokenPayload): string {
    return jwt.sign(payload, env.JWT_SECRET, {
      expiresIn: env.JWT_EXPIRES_IN as any,
      subject: payload.sub,
    });
  }

  verify(token: string): TokenPayload {
    try {
      return jwt.verify(token, env.JWT_SECRET) as TokenPayload;
    } catch {
      throw new UnauthorizedError("Token inválido ou expirado.");
    }
  }
}
