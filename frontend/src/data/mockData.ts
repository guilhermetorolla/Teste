import { Employee, Department, CultureValue, Feedback, RankingEntry } from "./types";

const avatarUrl = (seed: string) =>
  `https://api.dicebear.com/8.x/avataaars/svg?seed=${seed}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`;

export const employees: Employee[] = [
  { id: "1", name: "Ana Beatriz Costa", email: "ana.costa@empresa.com", avatar: avatarUrl("Ana"), role: "Product Manager", department: "Produto", departmentId: "d1", points: 480, status: "active", joinedAt: "2023-03-15" },
  { id: "2", name: "Carlos Eduardo Silva", email: "carlos.silva@empresa.com", avatar: avatarUrl("Carlos"), role: "Desenvolvedor Senior", department: "Tecnologia", departmentId: "d2", points: 420, status: "active", joinedAt: "2022-08-01" },
  { id: "3", name: "Mariana Oliveira", email: "mariana.oliveira@empresa.com", avatar: avatarUrl("Mariana"), role: "Designer UX", department: "Design", departmentId: "d3", points: 390, status: "active", joinedAt: "2023-01-10" },
  { id: "4", name: "Rafael Santos", email: "rafael.santos@empresa.com", avatar: avatarUrl("Rafael"), role: "Analista de Dados", department: "Tecnologia", departmentId: "d2", points: 350, status: "active", joinedAt: "2023-05-20" },
  { id: "5", name: "Juliana Mendes", email: "juliana.mendes@empresa.com", avatar: avatarUrl("Juliana"), role: "Coordenadora de RH", department: "Pessoas", departmentId: "d4", points: 520, status: "active", joinedAt: "2021-11-03" },
  { id: "6", name: "Pedro Henrique Lima", email: "pedro.lima@empresa.com", avatar: avatarUrl("Pedro"), role: "Engenheiro de Software", department: "Tecnologia", departmentId: "d2", points: 310, status: "active", joinedAt: "2023-07-12" },
  { id: "7", name: "Camila Ferreira", email: "camila.ferreira@empresa.com", avatar: avatarUrl("Camila"), role: "Analista de Marketing", department: "Marketing", departmentId: "d5", points: 290, status: "active", joinedAt: "2023-02-28" },
  { id: "8", name: "Lucas Almeida", email: "lucas.almeida@empresa.com", avatar: avatarUrl("Lucas"), role: "Tech Lead", department: "Tecnologia", departmentId: "d2", points: 460, status: "active", joinedAt: "2022-04-15" },
  { id: "9", name: "Fernanda Rocha", email: "fernanda.rocha@empresa.com", avatar: avatarUrl("Fernanda"), role: "Gerente Comercial", department: "Comercial", departmentId: "d6", points: 380, status: "active", joinedAt: "2022-09-01" },
  { id: "10", name: "Thiago Barbosa", email: "thiago.barbosa@empresa.com", avatar: avatarUrl("ThiagoB"), role: "Analista Financeiro", department: "Financeiro", departmentId: "d7", points: 260, status: "inactive", joinedAt: "2023-06-10" },
  { id: "11", name: "Isabela Martins", email: "isabela.martins@empresa.com", avatar: avatarUrl("Isabela"), role: "Scrum Master", department: "Produto", departmentId: "d1", points: 340, status: "active", joinedAt: "2023-04-05" },
  { id: "12", name: "Gabriel Souza", email: "gabriel.souza@empresa.com", avatar: avatarUrl("Gabriel"), role: "DevOps Engineer", department: "Tecnologia", departmentId: "d2", points: 300, status: "active", joinedAt: "2023-08-20" },
];

export const departments: Department[] = [
  { id: "d1", name: "Produto", leader: "Ana Beatriz Costa", leaderId: "1", employeeCount: 8, totalPoints: 2450, color: "162 63% 30%" },
  { id: "d2", name: "Tecnologia", leader: "Lucas Almeida", leaderId: "8", employeeCount: 15, totalPoints: 4200, color: "210 70% 45%" },
  { id: "d3", name: "Design", leader: "Mariana Oliveira", leaderId: "3", employeeCount: 5, totalPoints: 1680, color: "280 60% 50%" },
  { id: "d4", name: "Pessoas", leader: "Juliana Mendes", leaderId: "5", employeeCount: 6, totalPoints: 1920, color: "340 65% 50%" },
  { id: "d5", name: "Marketing", leader: "Camila Ferreira", leaderId: "7", employeeCount: 7, totalPoints: 1540, color: "25 80% 50%" },
  { id: "d6", name: "Comercial", leader: "Fernanda Rocha", leaderId: "9", employeeCount: 10, totalPoints: 2800, color: "42 90% 55%" },
  { id: "d7", name: "Financeiro", leader: "Thiago Barbosa", leaderId: "10", employeeCount: 4, totalPoints: 980, color: "200 50% 40%" },
];

export const cultureValues: CultureValue[] = [
  { id: "v1", name: "Colaboração", description: "Trabalhamos juntos para alcançar resultados excepcionais, compartilhando conhecimento e apoiando uns aos outros.", icon: "Users", color: "162 63% 30%", usageCount: 145 },
  { id: "v2", name: "Inovação", description: "Buscamos constantemente novas formas de resolver problemas e criar valor, desafiando o status quo.", icon: "Lightbulb", color: "42 90% 55%", usageCount: 128 },
  { id: "v3", name: "Excelência", description: "Perseguimos a qualidade em tudo que fazemos, com atenção aos detalhes e compromisso com resultados.", icon: "Star", color: "280 60% 50%", usageCount: 112 },
  { id: "v4", name: "Integridade", description: "Agimos com ética e transparência, mantendo a confiança como base de todas as relações.", icon: "Shield", color: "210 70% 45%", usageCount: 98 },
  { id: "v5", name: "Empatia", description: "Valorizamos as pessoas, ouvimos ativamente e nos colocamos no lugar do outro.", icon: "Heart", color: "340 65% 50%", usageCount: 87 },
  { id: "v6", name: "Protagonismo", description: "Tomamos a iniciativa, assumimos responsabilidades e somos donos dos nossos resultados.", icon: "Rocket", color: "25 80% 50%", usageCount: 76 },
];

export const feedbacks: Feedback[] = [
  { id: "f1", fromId: "5", fromName: "Juliana Mendes", fromAvatar: avatarUrl("Juliana"), toId: "2", toName: "Carlos Eduardo Silva", toAvatar: avatarUrl("Carlos"), toDepartment: "Tecnologia", valueId: "v1", valueName: "Colaboração", message: "Carlos foi essencial na integração entre as equipes de produto e tech. Sua disponibilidade e proatividade fizeram toda a diferença no sprint.", coins: 50, status: "approved", createdAt: "2025-03-15" },
  { id: "f2", fromId: "8", fromName: "Lucas Almeida", fromAvatar: avatarUrl("Lucas"), toId: "3", toName: "Mariana Oliveira", toAvatar: avatarUrl("Mariana"), toDepartment: "Design", valueId: "v2", valueName: "Inovação", message: "Mariana trouxe uma abordagem completamente nova para o redesign do dashboard. O resultado superou todas as expectativas.", coins: 40, status: "approved", createdAt: "2025-03-14" },
  { id: "f3", fromId: "1", fromName: "Ana Beatriz Costa", fromAvatar: avatarUrl("Ana"), toId: "6", toName: "Pedro Henrique Lima", toAvatar: avatarUrl("Pedro"), toDepartment: "Tecnologia", valueId: "v3", valueName: "Excelência", message: "Pedro entregou a feature de relatórios com qualidade impecável, zero bugs em produção e documentação completa.", coins: 60, status: "approved", createdAt: "2025-03-13" },
  { id: "f4", fromId: "9", fromName: "Fernanda Rocha", fromAvatar: avatarUrl("Fernanda"), toId: "7", toName: "Camila Ferreira", toAvatar: avatarUrl("Camila"), toDepartment: "Marketing", valueId: "v5", valueName: "Empatia", message: "Camila demonstrou sensibilidade incrível ao adaptar a campanha para incluir a perspectiva dos nossos clientes menores.", coins: 35, status: "pending", createdAt: "2025-03-16" },
  { id: "f5", fromId: "3", fromName: "Mariana Oliveira", fromAvatar: avatarUrl("Mariana"), toId: "11", toName: "Isabela Martins", toAvatar: avatarUrl("Isabela"), toDepartment: "Produto", valueId: "v6", valueName: "Protagonismo", message: "Isabela assumiu a liderança da retrospectiva e implementou mudanças que melhoraram a velocity do time em 25%.", coins: 45, status: "approved", createdAt: "2025-03-12" },
  { id: "f6", fromId: "2", fromName: "Carlos Eduardo Silva", fromAvatar: avatarUrl("Carlos"), toId: "12", toName: "Gabriel Souza", toAvatar: avatarUrl("Gabriel"), toDepartment: "Tecnologia", valueId: "v4", valueName: "Integridade", message: "Gabriel identificou e reportou proativamente uma vulnerabilidade de segurança antes que causasse qualquer impacto.", coins: 55, status: "pending", createdAt: "2025-03-17" },
  { id: "f7", fromId: "7", fromName: "Camila Ferreira", fromAvatar: avatarUrl("Camila"), toId: "5", toName: "Juliana Mendes", toAvatar: avatarUrl("Juliana"), toDepartment: "Pessoas", valueId: "v1", valueName: "Colaboração", message: "Juliana organizou o workshop de cultura que uniu todos os departamentos. Foi transformador!", coins: 50, status: "approved", createdAt: "2025-03-11" },
  { id: "f8", fromId: "6", fromName: "Pedro Henrique Lima", fromAvatar: avatarUrl("Pedro"), toId: "8", toName: "Lucas Almeida", toAvatar: avatarUrl("Lucas"), toDepartment: "Tecnologia", valueId: "v2", valueName: "Inovação", message: "Lucas propôs a adoção de uma nova arquitetura que reduziu o tempo de deploy em 60%.", coins: 70, status: "approved", createdAt: "2025-03-10" },
  { id: "f9", fromId: "11", fromName: "Isabela Martins", fromAvatar: avatarUrl("Isabela"), toId: "1", toName: "Ana Beatriz Costa", toAvatar: avatarUrl("Ana"), toDepartment: "Produto", valueId: "v3", valueName: "Excelência", message: "Ana conduziu o planejamento do Q2 com maestria, garantindo alinhamento entre todas as squads.", coins: 45, status: "rejected", createdAt: "2025-03-09" },
  { id: "f10", fromId: "4", fromName: "Rafael Santos", fromAvatar: avatarUrl("Rafael"), toId: "9", toName: "Fernanda Rocha", toAvatar: avatarUrl("Fernanda"), toDepartment: "Comercial", valueId: "v6", valueName: "Protagonismo", message: "Fernanda identificou uma oportunidade de mercado e liderou a estratégia que resultou em 3 novos contratos.", coins: 65, status: "approved", createdAt: "2025-03-08" },
];

export const ranking: RankingEntry[] = employees
  .sort((a, b) => b.points - a.points)
  .map((e, i) => ({
    rank: i + 1,
    employeeId: e.id,
    name: e.name,
    avatar: e.avatar,
    department: e.department,
    points: e.points,
  }));

export const dashboardStats = {
  totalCoins: 12450,
  totalFeedbacks: 347,
  activeEmployees: 11,
  topValue: "Colaboração",
  coinsThisMonth: 1850,
  feedbacksThisMonth: 42,
};
