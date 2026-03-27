"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
const zod_1 = require("zod");
const envSchema = zod_1.z.object({
    DATABASE_URL: zod_1.z.string().min(1),
    JWT_SECRET: zod_1.z.string().min(16, "JWT_SECRET deve ter ao menos 16 caracteres"),
    JWT_EXPIRES_IN: zod_1.z.string().default("7d"),
    PORT: zod_1.z.coerce.number().default(3333),
    NODE_ENV: zod_1.z.enum(["development", "production", "test"]).default("development"),
    CORS_ORIGIN: zod_1.z.string().default("http://localhost:5173"),
});
const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
    console.error("❌ Variáveis de ambiente inválidas:");
    console.error(parsed.error.flatten().fieldErrors);
    process.exit(1);
}
exports.env = parsed.data;
