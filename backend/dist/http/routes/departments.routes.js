"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.departmentRoutes = departmentRoutes;
const zod_1 = require("zod");
const createSchema = zod_1.z.object({
    name: zod_1.z.string().min(2, "Nome deve ter ao menos 2 caracteres."),
    description: zod_1.z.string().optional(),
});
const updateSchema = zod_1.z.object({
    name: zod_1.z.string().min(2).optional(),
    description: zod_1.z.string().optional(),
});
function departmentRoutes(listDepartments, createDepartment, updateDepartment, auth) {
    return async (app) => {
        const authenticated = [auth.authenticate];
        const adminOnly = [auth.authenticate, auth.requireRole("ADMIN")];
        // GET /departments
        app.get("/", { preHandler: authenticated }, async (_req, reply) => {
            const result = await listDepartments.execute();
            return reply.send({ success: true, data: result });
        });
        // POST /departments
        app.post("/", { preHandler: adminOnly }, async (req, reply) => {
            const body = createSchema.parse(req.body);
            const result = await createDepartment.execute(body);
            return reply.status(201).send({ success: true, data: result });
        });
        // PUT /departments/:id
        app.put("/:id", { preHandler: adminOnly }, async (req, reply) => {
            const body = updateSchema.parse(req.body);
            const result = await updateDepartment.execute(req.params.id, body);
            return reply.send({ success: true, data: result });
        });
    };
}
