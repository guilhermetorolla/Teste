"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userRoutes = userRoutes;
const zod_1 = require("zod");
const createUserSchema = zod_1.z.object({
    name: zod_1.z.string().min(2),
    email: zod_1.z.string().email(),
    password: zod_1.z.string().min(6),
    role: zod_1.z.enum(["EMPLOYEE", "LEADER", "ADMIN"]).optional(),
    departmentId: zod_1.z.string().uuid().optional(),
    avatarUrl: zod_1.z.string().url().optional(),
});
const updateUserSchema = zod_1.z.object({
    name: zod_1.z.string().min(2).optional(),
    role: zod_1.z.enum(["EMPLOYEE", "LEADER", "ADMIN"]).optional(),
    departmentId: zod_1.z.string().uuid().optional(),
    avatarUrl: zod_1.z.string().url().optional(),
});
function userRoutes(listUsers, getUserById, createUser, updateUser, setStatus, deleteUser, auth) {
    return async (app) => {
        const adminOnly = [auth.authenticate, auth.requireRole("ADMIN")];
        const authenticated = [auth.authenticate];
        // GET /users
        app.get("/", { preHandler: authenticated }, async (req, reply) => {
            const result = await listUsers.execute(req.query, req.query);
            return reply.send({ success: true, ...result });
        });
        // GET /users/:id
        app.get("/:id", { preHandler: authenticated }, async (req, reply) => {
            const result = await getUserById.execute(req.params.id);
            return reply.send({ success: true, data: result });
        });
        // POST /users — admin cria usuários
        app.post("/", { preHandler: adminOnly }, async (req, reply) => {
            const body = createUserSchema.parse(req.body);
            const result = await createUser.execute(body);
            return reply.status(201).send({ success: true, data: result });
        });
        // PUT /users/:id
        app.put("/:id", { preHandler: adminOnly }, async (req, reply) => {
            const body = updateUserSchema.parse(req.body);
            const result = await updateUser.execute(req.params.id, body);
            return reply.send({ success: true, data: result });
        });
        // PATCH /users/:id/status
        app.patch("/:id/status", { preHandler: adminOnly }, async (req, reply) => {
            const { active } = zod_1.z.object({ active: zod_1.z.boolean() }).parse(req.body);
            const result = await setStatus.execute(req.params.id, active);
            return reply.send({ success: true, data: result });
        });
        // DELETE /users/:id
        app.delete("/:id", { preHandler: adminOnly }, async (req, reply) => {
            const result = await deleteUser.execute(req.params.id);
            return reply.send({ success: true, data: result });
        });
    };
}
