import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Iniciando seed limpo (produção)...\n");

  // ── Limpar dados existentes ────────────────────────────────────────────────
  console.log("🗑️  Limpando dados anteriores...");
  await prisma.notification.deleteMany({});
  await prisma.automationEvent.deleteMany({});
  await prisma.automationConfig.deleteMany({});
  await prisma.prizeRedemption.deleteMany({});
  await prisma.prize.deleteMany({});
  await prisma.muralEvent.deleteMany({});
  await prisma.pointTransaction.deleteMany({});
  await prisma.feedback.deleteMany({});
  await prisma.userRoleOverride.deleteMany({});
  await prisma.rolePermission.deleteMany({});
  await prisma.permission.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.cultureValue.deleteMany({});
  await prisma.department.deleteMany({});
  console.log("✅ Dados anteriores removidos\n");

  // ── Departamentos (estrutura base) ─────────────────────────────────────────
  const depts = await Promise.all([
    prisma.department.create({ data: { name: "Produto", description: "Gestão de produto e roadmap", active: true } }),
    prisma.department.create({ data: { name: "Tecnologia", description: "Desenvolvimento e infraestrutura", active: true } }),
    prisma.department.create({ data: { name: "Design", description: "UX, UI e pesquisa de usuário", active: true } }),
    prisma.department.create({ data: { name: "Pessoas", description: "RH, cultura e desenvolvimento", active: true } }),
    prisma.department.create({ data: { name: "Marketing", description: "Growth, conteúdo e marca", active: true } }),
  ]);
  console.log(`✅ ${depts.length} departamentos criados`);

  // ── Valores culturais (estrutura base) ─────────────────────────────────────
  const values = await Promise.all([
    prisma.cultureValue.create({ data: { name: "Colaboração", description: "Trabalhamos juntos para alcançar resultados excepcionais, compartilhando conhecimento.", icon: "Users", color: "162 63% 30%" } }),
    prisma.cultureValue.create({ data: { name: "Inovação", description: "Buscamos constantemente novas formas de resolver problemas e criar valor.", icon: "Lightbulb", color: "42 90% 55%" } }),
    prisma.cultureValue.create({ data: { name: "Excelência", description: "Perseguimos a qualidade em tudo que fazemos, com atenção aos detalhes.", icon: "Star", color: "280 60% 50%" } }),
    prisma.cultureValue.create({ data: { name: "Integridade", description: "Agimos com ética e transparência, mantendo a confiança como base.", icon: "Shield", color: "210 70% 45%" } }),
    prisma.cultureValue.create({ data: { name: "Empatia", description: "Valorizamos as pessoas, ouvimos ativamente e nos colocamos no lugar do outro.", icon: "Heart", color: "340 65% 50%" } }),
    prisma.cultureValue.create({ data: { name: "Protagonismo", description: "Tomamos a iniciativa, assumimos responsabilidades e somos donos dos nossos resultados.", icon: "Rocket", color: "25 80% 50%" } }),
  ]);
  console.log(`✅ ${values.length} valores culturais criados`);

  // ── Usuário Admin (para início de uso) ──────────────────────────────────────
  const adminHash = await bcrypt.hash("admin123", 10);
  const admin = await prisma.user.create({
    data: {
      name: "Administrador",
      email: "admin@empresa.com",
      passwordHash: adminHash,
      role: "ADMIN",
      departmentId: depts[3].id, // Pessoas
      active: true,
    },
  });
  console.log(`✅ Usuário admin criado: ${admin.email}`);

  // ── Permissões (estrutura base) ────────────────────────────────────────────
  const permissionDefs = [
    { module: "users", action: "view", description: "Visualizar usuários" },
    { module: "users", action: "create", description: "Criar usuários" },
    { module: "users", action: "edit", description: "Editar usuários" },
    { module: "users", action: "delete", description: "Deletar usuários" },
    { module: "feedbacks", action: "view", description: "Visualizar feedbacks" },
    { module: "feedbacks", action: "create", description: "Criar feedbacks" },
    { module: "feedbacks", action: "approve", description: "Aprovar feedbacks" },
    { module: "feedbacks", action: "reject", description: "Rejeitar feedbacks" },
    { module: "departments", action: "view", description: "Visualizar departamentos" },
    { module: "departments", action: "manage", description: "Gerenciar departamentos" },
    { module: "culture", action: "view", description: "Visualizar valores culturais" },
    { module: "culture", action: "manage", description: "Gerenciar valores culturais" },
    { module: "ranking", action: "view", description: "Visualizar ranking" },
    { module: "prizes", action: "view", description: "Visualizar prêmios" },
    { module: "prizes", action: "manage", description: "Gerenciar prêmios" },
    { module: "prizes", action: "redeem", description: "Resgatar prêmios" },
    { module: "mural", action: "view", description: "Visualizar mural" },
    { module: "mural", action: "manage", description: "Gerenciar mural" },
    { module: "automation", action: "view", description: "Visualizar automações" },
    { module: "automation", action: "manage", description: "Gerenciar automações" },
  ];

  const permissions = [];
  for (const p of permissionDefs) {
    const perm = await prisma.permission.create({ data: p });
    permissions.push(perm);
  }
  console.log(`✅ ${permissions.length} permissões criadas`);

  // ── Atribuir todas as permissões ao ADMIN ───────────────────────────────────
  for (const perm of permissions) {
    await prisma.rolePermission.create({
      data: {
        role: "ADMIN",
        permissionId: perm.id,
      },
    });
  }
  console.log(`✅ Permissões atribuídas ao role ADMIN`);

  // ── Atribuir permissões básicas aos outros roles ────────────────────────────
  const leaderPermissions = permissions.filter(
    (p) =>
      (p.module === "feedbacks" && ["view", "create", "approve", "reject"].includes(p.action)) ||
      (p.module === "users" && ["view", "edit"].includes(p.action)) ||
      (p.module === "ranking" && p.action === "view") ||
      (p.module === "prizes" && ["view", "redeem"].includes(p.action)) ||
      (p.module === "mural" && p.action === "view") ||
      (p.module === "culture" && p.action === "view")
  );

  for (const perm of leaderPermissions) {
    await prisma.rolePermission.create({
      data: {
        role: "LEADER",
        permissionId: perm.id,
      },
    });
  }
  console.log(`✅ Permissões atribuídas ao role LEADER`);

  const employeePermissions = permissions.filter(
    (p) =>
      (p.module === "feedbacks" && ["view", "create"].includes(p.action)) ||
      (p.module === "ranking" && p.action === "view") ||
      (p.module === "prizes" && ["view", "redeem"].includes(p.action)) ||
      (p.module === "mural" && p.action === "view") ||
      (p.module === "culture" && p.action === "view")
  );

  for (const perm of employeePermissions) {
    await prisma.rolePermission.create({
      data: {
        role: "EMPLOYEE",
        permissionId: perm.id,
      },
    });
  }
  console.log(`✅ Permissões atribuídas ao role EMPLOYEE`);

  console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("✅ Seed limpo concluído com sucesso!");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("\nCredenciais de acesso:");
  console.log("  Admin: admin@empresa.com / admin123");
  console.log("\nEstrutura criada:");
  console.log(`  - ${depts.length} departamentos`);
  console.log(`  - ${values.length} valores culturais`);
  console.log(`  - 1 usuário admin`);
  console.log(`  - ${permissions.length} permissões`);
  console.log("\nBanco de dados pronto para uso real! 🚀");
}

main()
  .catch((e) => {
    console.error("❌ Erro no seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
