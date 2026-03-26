// Hook to read module enabled state from localStorage (same key as ModuleSettings)
const STORAGE_KEY = "reconhece:module-configs";

interface ModuleState {
  key: string;
  enabled: boolean;
}

export function useModuleEnabled(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const modules: ModuleState[] = JSON.parse(raw);
    const map: Record<string, boolean> = {};
    modules.forEach((m) => { map[m.key] = m.enabled; });
    return map;
  } catch {
    return {};
  }
}

// Map module keys to sidebar path prefixes
export const MODULE_PATH_MAP: Record<string, string> = {
  dashboard: "/dashboard",
  employees: "/colaboradores",
  departments: "/departamentos",
  culture: "/cultura",
  feedbacks: "/feedbacks",
  approvals: "/aprovacoes",
  ranking: "/ranking",
  mural: "/mural",
};
