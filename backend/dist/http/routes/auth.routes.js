"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authRoutes = authRoutes;
const zod_1 = require("zod");
const loginSchema = zod_1.z.object({
    email: zod_1.z.string().email("E-mail inválido."),
    password: zod_1.z.string().min(6, "Senha deve ter ao menos 6 caracteres."),
});
function authRoutes(loginUseCase, getMeUseCase, auth) {
    return async (app) => {
        // POST /auth/login
        app.post("/login", async (req, reply) => {
            const body = loginSchema.parse(req.body);
            const result = await loginUseCase.execute(body);
            return reply.status(200).send({ success: true, data: result });
        });
        // GET /auth/me
        app.get("/me", { preHandler: [auth.authenticate] }, async (req, reply) => {
            const result = await getMeUseCase.execute(req.currentUser.sub);
            return reply.send({ success: true, data: result });
        });
    };
}
