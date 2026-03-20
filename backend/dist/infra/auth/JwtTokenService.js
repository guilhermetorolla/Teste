"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JwtTokenService = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const AppError_1 = require("../../shared/errors/AppError");
const env_1 = require("../config/env");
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
class JwtTokenService {
    sign(payload) {
        return jsonwebtoken_1.default.sign(payload, env_1.env.JWT_SECRET, {
            expiresIn: env_1.env.JWT_EXPIRES_IN,
            subject: payload.sub,
        });
    }
    verify(token) {
        try {
            return jsonwebtoken_1.default.verify(token, env_1.env.JWT_SECRET);
        }
        catch {
            throw new AppError_1.UnauthorizedError("Token inválido ou expirado.");
        }
    }
}
exports.JwtTokenService = JwtTokenService;
