import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Iniciando seed...\n");

  // ── Departamentos ────────────────────────────────────────────────────────
  const depts = await Promise.all([
    prisma.department.upsert({ where: { id: "d1" }, update: {}, create: { id: "d1", name: "Produto", description: "Gestão de produto e roadmap" } }),
    prisma.department.upsert({ where: { id: "d2" }, update: {}, create: { id: "d2", name: "Tecnologia", description: "Desenvolvimento e infraestrutura" } }),
    prisma.department.upsert({ where: { id: "d3" }, update: {}, create: { id: "d3", name: "Design", description: "UX, UI e pesquisa de usuário" } }),
    prisma.department.upsert({ where: { id: "d4" }, update: {}, create: { id: "d4", name: "Pessoas", description: "RH, cultura e desenvolvimento" } }),
    prisma.department.upsert({ where: { id: "d5" }, update: {}, create: { id: "d5", name: "Marketing", description: "Growth, conteúdo e marca" } }),
  ]);
  console.log(`✅ ${depts.length} departamentos criados`);

  // ── Valores culturais ────────────────────────────────────────────────────
  const values = await Promise.all([
    prisma.cultureValue.upsert({ where: { id: "v1" }, update: {}, create: { id: "v1", name: "Colaboração", description: "Trabalhamos juntos para alcançar resultados excepcionais, compartilhando conhecimento.", icon: "Users", color: "162 63% 30%" } }),
    prisma.cultureValue.upsert({ where: { id: "v2" }, update: {}, create: { id: "v2", name: "Inovação", description: "Buscamos constantemente novas formas de resolver problemas e criar valor.", icon: "Lightbulb", color: "42 90% 55%" } }),
    prisma.cultureValue.upsert({ where: { id: "v3" }, update: {}, create: { id: "v3", name: "Excelência", description: "Perseguimos a qualidade em tudo que fazemos, com atenção aos detalhes.", icon: "Star", color: "280 60% 50%" } }),
    prisma.cultureValue.upsert({ where: { id: "v4" }, update: {}, create: { id: "v4", name: "Integridade", description: "Agimos com ética e transparência, mantendo a confiança como base.", icon: "Shield", color: "210 70% 45%" } }),
    prisma.cultureValue.upsert({ where: { id: "v5" }, update: {}, create: { id: "v5", name: "Empatia", description: "Valorizamos as pessoas, ouvimos ativamente e nos colocamos no lugar do outro.", icon: "Heart", color: "340 65% 50%" } }),
    prisma.cultureValue.upsert({ where: { id: "v6" }, update: {}, create: { id: "v6", name: "Protagonismo", description: "Tomamos a iniciativa, assumimos responsabilidades e somos donos dos nossos resultados.", icon: "Rocket", color: "25 80% 50%" } }),
  ]);
  console.log(`✅ ${values.length} valores culturais criados`);

  // ── Usuários ─────────────────────────────────────────────────────────────
  const avatar = (seed: string) =>
    `https://api.dicebear.com/8.x/avataaars/svg?seed=${seed}&backgroundColor=b6e3f4,c0aede`;

  const hash = await bcrypt.hash("senha123", 10);
  const adminHash = await bcrypt.hash("admin123", 10);
  const leaderHash = await bcrypt.hash("lider123", 10);

  const users = await Promise.all([
    // Admin
    prisma.user.upsert({
      where: { email: "admin@empresa.com" },
      update: {},
      create: { name: "Admin Reconhece", email: "admin@empresa.com", passwordHash: adminHash, role: "ADMIN", departmentId: "d4", avatarUrl: avatar("Admin"), active: true },
    }),
    // Líderes
    prisma.user.upsert({
      where: { email: "lucas.almeida@empresa.com" },
      update: {},
      create: { id: "u2", name: "Lucas Almeida", email: "lucas.almeida@empresa.com", passwordHash: leaderHash, role: "LEADER", departmentId: "d2", avatarUrl: avatar("Lucas"), active: true },
    }),
    prisma.user.upsert({
      where: { email: "juliana.mendes@empresa.com" },
      update: {},
      create: { id: "u3", name: "Juliana Mendes", email: "juliana.mendes@empresa.com", passwordHash: leaderHash, role: "LEADER", departmentId: "d4", avatarUrl: avatar("Juliana"), active: true },
    }),
    // Colaboradores
    prisma.user.upsert({
      where: { email: "ana.costa@empresa.com" },
      update: {},
      create: { id: "u4", name: "Ana Beatriz Costa", email: "ana.costa@empresa.com", passwordHash: hash, role: "EMPLOYEE", departmentId: "d1", avatarUrl: avatar("Ana"), active: true },
    }),
    prisma.user.upsert({
      where: { email: "carlos.silva@empresa.com" },
      update: {},
      create: { id: "u5", name: "Carlos Eduardo Silva", email: "carlos.silva@empresa.com", passwordHash: hash, role: "EMPLOYEE", departmentId: "d2", avatarUrl: avatar("Carlos"), active: true },
    }),
    prisma.user.upsert({
      where: { email: "mariana.oliveira@empresa.com" },
      update: {},
      create: { id: "u6", name: "Mariana Oliveira", email: "mariana.oliveira@empresa.com", passwordHash: hash, role: "EMPLOYEE", departmentId: "d3", avatarUrl: avatar("Mariana"), active: true },
    }),
    prisma.user.upsert({
      where: { email: "pedro.lima@empresa.com" },
      update: {},
      create: { id: "u7", name: "Pedro Henrique Lima", email: "pedro.lima@empresa.com", passwordHash: hash, role: "EMPLOYEE", departmentId: "d2", avatarUrl: avatar("Pedro"), active: true },
    }),
    prisma.user.upsert({
      where: { email: "camila.ferreira@empresa.com" },
      update: {},
      create: { id: "u8", name: "Camila Ferreira", email: "camila.ferreira@empresa.com", passwordHash: hash, role: "EMPLOYEE", departmentId: "d5", avatarUrl: avatar("Camila"), active: true },
    }),
  ]);
  console.log(`✅ ${users.length} usuários criados`);

  // ── Feedbacks de exemplo ─────────────────────────────────────────────────
  const feedbacks = await Promise.all([
    prisma.feedback.upsert({
      where: { id: "f1" },
      update: {},
      create: { id: "f1", senderId: "u3", receiverId: "u5", departmentId: "d2", cultureValueId: "v1", message: "Carlos foi essencial na integração entre as equipes de produto e tech. Sua disponibilidade e proatividade fizeram toda a diferença no sprint.", coins: 50, status: "APPROVED", approvedById: "u2", approvedAt: new Date("2025-03-15") },
    }),
    prisma.feedback.upsert({
      where: { id: "f2" },
      update: {},
      create: { id: "f2", senderId: "u2", receiverId: "u6", departmentId: "d3", cultureValueId: "v2", message: "Mariana trouxe uma abordagem completamente nova para o redesign do dashboard. O resultado superou todas as expectativas da equipe.", coins: 40, status: "APPROVED", approvedById: "u2", approvedAt: new Date("2025-03-14") },
    }),
    prisma.feedback.upsert({
      where: { id: "f3" },
      update: {},
      create: { id: "f3", senderId: "u4", receiverId: "u7", departmentId: "d2", cultureValueId: "v3", message: "Pedro entregou a feature de relatórios com qualidade impecável, zero bugs em produção e documentação completa para o time.", coins: 60, status: "APPROVED", approvedById: "u2", approvedAt: new Date("2025-03-13") },
    }),
    prisma.feedback.upsert({
      where: { id: "f4" },
      update: {},
      create: { id: "f4", senderId: "u6", receiverId: "u4", departmentId: "d1", cultureValueId: "v5", message: "Ana conduziu o planejamento do Q2 com maestria, garantindo alinhamento entre todas as squads e times envolvidos.", coins: 45, status: "PENDING" },
    }),
    prisma.feedback.upsert({
      where: { id: "f5" },
      update: {},
      create: { id: "f5", senderId: "u7", receiverId: "u2", departmentId: "d2", cultureValueId: "v2", message: "Lucas propôs a adoção de uma nova arquitetura que reduziu o tempo de deploy em 60%, impactando toda a velocidade do time.", coins: 70, status: "PENDING" },
    }),
  ]);
  console.log(`✅ ${feedbacks.length} feedbacks criados`);

  // ── Transações de pontos para feedbacks aprovados ─────────────────────────
  const approvedFeedbacks = [
    { id: "f1", receiverId: "u5", coins: 50 },
    { id: "f2", receiverId: "u6", coins: 40 },
    { id: "f3", receiverId: "u7", coins: 60 },
  ];

  for (const f of approvedFeedbacks) {
    await prisma.pointTransaction.upsert({
      where: { id: `pt-${f.id}` },
      update: {},
      create: { id: `pt-${f.id}`, userId: f.receiverId, feedbackId: f.id, points: f.coins, type: "CREDIT" },
    });
  }
  console.log(`✅ ${approvedFeedbacks.length} transações de pontos criadas`);

  // ── Permissões base (RBAC) ───────────────────────────────────────────────
  const permissionDefs = [
    { module: "feedbacks", action: "create", description: "Criar feedbacks" },
    { module: "feedbacks", action: "view", description: "Visualizar feedbacks" },
    { module: "feedbacks", action: "approve", description: "Aprovar feedbacks" },
    { module: "feedbacks", action: "reject", description: "Rejeitar feedbacks" },
    { module: "departments", action: "view", description: "Visualizar departamentos" },
    { module: "departments", action: "manage", description: "Gerenciar departamentos" },
    { module: "users", action: "view", description: "Visualizar colaboradores" },
    { module: "users", action: "manage", description: "Gerenciar colaboradores" },
    { module: "culture", action: "view", description: "Visualizar valores culturais" },
    { module: "culture", action: "manage", description: "Gerenciar valores culturais" },
    { module: "mural", action: "view", description: "Visualizar mural" },
    { module: "mural", action: "manage", description: "Gerenciar mural" },
    { module: "prizes", action: "view", description: "Visualizar prêmios" },
    { module: "prizes", action: "manage", description: "Gerenciar prêmios" },
    { module: "prizes", action: "redeem", description: "Resgatar prêmios" },
    { module: "ranking", action: "view", description: "Visualizar ranking" },
    { module: "dashboard", action: "view", description: "Visualizar dashboard" },
    { module: "permissions", action: "manage", description: "Gerenciar permissões" },
    { module: "automation", action: "manage", description: "Gerenciar automações" },
    { module: "notifications", action: "view", description: "Visualizar notificações" },
  ];

  const permissions = [];
  for (const p of permissionDefs) {
    const perm = await prisma.permission.upsert({
      where: { module_action: { module: p.module, action: p.action } },
      update: {},
      create: p,
    });
    permissions.push(perm);
  }
  console.log(`✅ ${permissions.length} permissões criadas`);

  // ── Atribuir permissões aos roles ────────────────────────────────────────
  const rolePermissions: Record<string, string[]> = {
    ADMIN: permissionDefs.map((p) => `${p.module}.${p.action}`),
    MANAGER: [
      "feedbacks.create", "feedbacks.view", "feedbacks.approve", "feedbacks.reject",
      "departments.view", "departments.manage",
      "users.view", "users.manage",
      "culture.view", "culture.manage",
      "mural.view", "mural.manage",
      "prizes.view", "prizes.manage", "prizes.redeem",
      "ranking.view", "dashboard.view",
      "notifications.view",
    ],
    LEADER: [
      "feedbacks.create", "feedbacks.view", "feedbacks.approve", "feedbacks.reject",
      "departments.view",
      "users.view",
      "culture.view",
      "mural.view",
      "prizes.view", "prizes.redeem",
      "ranking.view", "dashboard.view",
      "notifications.view",
    ],
    EMPLOYEE: [
      "feedbacks.create", "feedbacks.view",
      "departments.view",
      "users.view",
      "culture.view",
      "mural.view",
      "prizes.view", "prizes.redeem",
      "ranking.view", "dashboard.view",
      "notifications.view",
    ],
  };

  let rpCount = 0;
  for (const [role, permKeys] of Object.entries(rolePermissions)) {
    for (const key of permKeys) {
      const [mod, act] = key.split(".");
      const perm = permissions.find((p) => p.module === mod && p.action === act);
      if (perm) {
        await prisma.rolePermission.upsert({
          where: { role_permissionId: { role: role as any, permissionId: perm.id } },
          update: {},
          create: { role: role as any, permissionId: perm.id },
        });
        rpCount++;
      }
    }
  }
  console.log(`✅ ${rpCount} atribuições role-permissão criadas`);

  // ── Eventos do Mural ─────────────────────────────────────────────────────
  const muralEvents = await Promise.all([
    prisma.muralEvent.upsert({
      where: { id: "me1" },
      update: {},
      create: {
        id: "me1", type: "FEEDBACK_APPROVED", feedbackId: "f1",
        title: "Reconhecimento aprovado!",
        message: "Carlos foi reconhecido por Colaboração pela equipe.",
        authorName: "Juliana Mendes", recipientName: "Carlos Eduardo Silva",
        highlight: true, active: true,
      },
    }),
    prisma.muralEvent.upsert({
      where: { id: "me2" },
      update: {},
      create: {
        id: "me2", type: "ANNOUNCEMENT",
        title: "Bem-vindos ao Reconhece!",
        message: "A plataforma de reconhecimento da empresa está no ar. Vamos valorizar quem faz a diferença!",
        highlight: false, active: true,
      },
    }),
    prisma.muralEvent.upsert({
      where: { id: "me3" },
      update: {},
      create: {
        id: "me3", type: "FEEDBACK_APPROVED", feedbackId: "f2",
        title: "Inovação reconhecida!",
        message: "Mariana trouxe uma abordagem completamente nova para o redesign do dashboard.",
        authorName: "Lucas Almeida", recipientName: "Mariana Oliveira",
        highlight: false, active: true,
      },
    }),
  ]);
  console.log(`✅ ${muralEvents.length} eventos do mural criados`);

  // ── Prêmios ──────────────────────────────────────────────────────────────
  const prizes = await Promise.all([
    prisma.prize.upsert({ where: { id: "pr1" }, update: {}, create: { id: "pr1", name: "Day Off", description: "Um dia de folga para recarregar as energias", cost: 200, stock: 5, active: true } }),
    prisma.prize.upsert({ where: { id: "pr2" }, update: {}, create: { id: "pr2", name: "Vale Presente R$50", description: "Vale presente para usar como quiser", cost: 100, stock: 10, active: true } }),
    prisma.prize.upsert({ where: { id: "pr3" }, update: {}, create: { id: "pr3", name: "Almoço com a Diretoria", description: "Almoço especial com os diretores da empresa", cost: 300, stock: 3, active: true } }),
    prisma.prize.upsert({ where: { id: "pr4" }, update: {}, create: { id: "pr4", name: "Curso Online", description: "Acesso a um curso online de sua escolha", cost: 150, stock: 8, active: true } }),
  ]);
  console.log(`✅ ${prizes.length} prêmios criados`);

  // ── Configurações de Automação (preparação) ──────────────────────────────────
  const autoConfigs = await Promise.all([
    prisma.automationConfig.upsert({
      where: { eventType: "FEEDBACK_APPROVED" },
      update: {},
      create: { eventType: "FEEDBACK_APPROVED", endpoint: null, method: "POST", active: false },
    }),
    prisma.automationConfig.upsert({
      where: { eventType: "MURAL_DISPLAY" },
      update: {},
      create: { eventType: "MURAL_DISPLAY", endpoint: null, method: "POST", active: false },
    }),
    prisma.automationConfig.upsert({
      where: { eventType: "PRIZE_REDEEMED" },
      update: {},
      create: { eventType: "PRIZE_REDEEMED", endpoint: null, method: "POST", active: false },
    }),
  ]);
  console.log(`✅ ${autoConfigs.length} configurações de automação criadas`);

  console.log(`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✅ Seed concluído com sucesso!

Credenciais de acesso:
  Admin:       admin@empresa.com    / admin123
  Líder:       lucas.almeida@...    / lider123
  Líder:       juliana.mendes@...   / lider123
  Colaborador: ana.costa@...        / senha123
  Colaborador: carlos.silva@...     / senha123
  (demais colaboradores também usam senha123)

Módulos seedados:
  - ${depts.length} departamentos
  - ${values.length} valores culturais
  - ${users.length} usuários
  - ${feedbacks.length} feedbacks
  - ${approvedFeedbacks.length} transações de pontos
  - ${permissions.length} permissões
  - ${rpCount} atribuições role-permissão
  - ${muralEvents.length} eventos do mural
  - ${prizes.length} prêmios
  - ${autoConfigs.length} configurações de automação
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  `);
}

main()
  .catch((e) => { console.error("❌ Seed falhou:", e); process.exit(1); })
  .finally(() => prisma.$disconnect());
