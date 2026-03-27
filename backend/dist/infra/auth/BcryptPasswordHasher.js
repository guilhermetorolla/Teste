"use strict";
// src/infra/auth/BcryptPasswordHasher.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BcryptPasswordHasher = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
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
class BcryptPasswordHasher {
    SALT_ROUNDS = 10;
    async hash(plain) {
        return bcryptjs_1.default.hash(plain, this.SALT_ROUNDS);
    }
    async compare(plain, hash) {
        return bcryptjs_1.default.compare(plain, hash);
    }
}
exports.BcryptPasswordHasher = BcryptPasswordHasher;
