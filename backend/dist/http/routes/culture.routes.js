"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cultureValueRoutes = cultureValueRoutes;
const zod_1 = require("zod");
const createSchema = zod_1.z.object({
    name: zod_1.z.string().min(2),
    description: zod_1.z.string().min(10),
    icon: zod_1.z.string().optional(),
    color: zod_1.z.string().optional(),
});
const updateSchema = createSchema.partial().extend({
    active: zod_1.z.boolean().optional(),
});
function cultureValueRoutes(listValues, createValue, updateValue, auth) {
    return async (app) => {
        const authenticated = [auth.authenticate];
        const adminOnly = [auth.authenticate, auth.requireRole("ADMIN")];
        // GET /culture-values
        app.get("/", { preHandler: authenticated }, async (_req, reply) => {
            const result = await listValues.execute();
            return reply.send({ success: true, data: result });
        });
        // POST /culture-values
        app.post("/", { preHandler: adminOnly }, async (req, reply) => {
            const body = createSchema.parse(req.body);
            const result = await createValue.execute(body);
            return reply.status(201).send({ success: true, data: result });
        });
        // PUT /culture-values/:id
        app.put("/:id", { preHandler: adminOnly }, async (req, reply) => {
            const body = updateSchema.parse(req.body);
            const result = await updateValue.execute(req.params.id, body);
            return reply.send({ success: true, data: result });
        });
    };
}
