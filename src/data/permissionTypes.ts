export interface AppPermission {
  key: string;
  label: string;
  description: string;
  group: string;
}

export interface PermissionProfile {
  id: string;
  name: string;
  title: string;
  description: string;
  permissions: string[]; // array of permission keys
  isDefault?: boolean;
  createdAt: string;
}

export const PERMISSION_GROUPS = [
  { key: "menu", label: "Menu & Navegação" },
  { key: "actions", label: "Ações" },
  { key: "admin", label: "Administração" },
] as const;

export const ALL_PERMISSIONS: AppPermission[] = [
  // Menu
  { key: "view_dashboard", label: "Dashboard", description: "Visualizar o painel principal", group: "menu" },
  { key: "view_employees", label: "Colaboradores", description: "Visualizar lista de colaboradores", group: "menu" },
  { key: "view_departments", label: "Departamentos", description: "Visualizar departamentos", group: "menu" },
  { key: "view_culture", label: "Cultura", description: "Visualizar valores e cultura", group: "menu" },
  { key: "view_feedbacks", label: "Feedbacks", description: "Visualizar feedbacks", group: "menu" },
  { key: "view_approvals", label: "Aprovações", description: "Visualizar painel de aprovações", group: "menu" },
  { key: "view_ranking", label: "Ranking", description: "Visualizar ranking", group: "menu" },
  { key: "view_mural", label: "Mural", description: "Visualizar mural de reconhecimentos", group: "menu" },
  { key: "view_leader_panel", label: "Painel do Líder", description: "Acessar painel de liderança", group: "menu" },
  { key: "view_admin", label: "Administração", description: "Acessar painel administrativo", group: "menu" },

  // Actions
  { key: "send_feedback", label: "Enviar Feedback", description: "Enviar reconhecimentos para colegas", group: "actions" },
  { key: "approve_feedback", label: "Aprovar Feedback", description: "Aprovar ou rejeitar feedbacks pendentes", group: "actions" },
  { key: "manage_employees", label: "Gerenciar Colaboradores", description: "Adicionar, editar e remover colaboradores", group: "actions" },
  { key: "manage_departments", label: "Gerenciar Departamentos", description: "Criar e editar departamentos", group: "actions" },
  { key: "manage_culture", label: "Gerenciar Cultura", description: "Editar valores, missão e campanhas", group: "actions" },
  { key: "manage_prizes", label: "Gerenciar Prêmios", description: "Criar e editar prêmios do ranking", group: "actions" },
  { key: "manage_mural", label: "Configurar Mural", description: "Configurar o mural de reconhecimentos", group: "actions" },

  // Admin
  { key: "manage_profiles", label: "Gerenciar Perfis", description: "Criar e editar perfis de permissão", group: "admin" },
  { key: "assign_profiles", label: "Atribuir Perfis", description: "Atribuir perfis a colaboradores", group: "admin" },
  { key: "view_reports", label: "Relatórios", description: "Acessar relatórios e exportações", group: "admin" },
];

export const DEFAULT_PROFILES: PermissionProfile[] = [
  {
    id: "profile-admin",
    name: "Administrador",
    title: "Acesso total",
    description: "Acesso completo a todas as funcionalidades do sistema",
    permissions: ALL_PERMISSIONS.map((p) => p.key),
    isDefault: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: "profile-leader",
    name: "Líder",
    title: "Gestão de equipe",
    description: "Acesso ao painel do líder, aprovações e gestão de equipe",
    permissions: [
      "view_dashboard", "view_employees", "view_departments", "view_culture",
      "view_feedbacks", "view_approvals", "view_ranking", "view_mural",
      "view_leader_panel", "send_feedback", "approve_feedback",
    ],
    isDefault: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: "profile-employee",
    name: "Colaborador",
    title: "Acesso básico",
    description: "Acesso para enviar e visualizar feedbacks",
    permissions: [
      "view_dashboard", "view_culture", "view_feedbacks",
      "view_ranking", "view_mural", "send_feedback",
    ],
    isDefault: true,
    createdAt: new Date().toISOString(),
  },
];
