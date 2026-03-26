import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import {
  LayoutDashboard, Users, Building2, Heart, MessageSquare,
  CheckCircle, Trophy, Tv, Save, RotateCcw, Gift,
} from "lucide-react";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

export interface ModuleConfig {
  key: string;
  label: string;
  icon: React.ElementType;
  enabled: boolean;
  // Module-specific settings
  settings: Record<string, string | number | boolean>;
}

const STORAGE_KEY = "reconhece:module-configs";

const DEFAULT_MODULES: ModuleConfig[] = [
  {
    key: "dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    enabled: true,
    settings: {
      showKpis: true,
      showChart: true,
      showRecentFeedbacks: true,
      refreshInterval: 30,
    },
  },
  {
    key: "employees",
    label: "Colaboradores",
    icon: Users,
    enabled: true,
    settings: {
      allowBulkImport: true,
      showPoints: true,
      defaultView: "grid",
      maxPerPage: 20,
    },
  },
  {
    key: "departments",
    label: "Departamentos",
    icon: Building2,
    enabled: true,
    settings: {
      showCoverImages: true,
      allowNesting: false,
      maxDepartments: 50,
    },
  },
  {
    key: "culture",
    label: "Cultura",
    icon: Heart,
    enabled: true,
    settings: {
      maxValues: 10,
      showBehaviors: true,
      showCampaigns: true,
      showMission: true,
    },
  },
  {
    key: "feedbacks",
    label: "Feedbacks",
    icon: MessageSquare,
    enabled: true,
    settings: {
      requireValue: true,
      minCoins: 1,
      maxCoins: 100,
      defaultCoins: 10,
      allowAnonymous: false,
      moderationEnabled: true,
    },
  },
  {
    key: "approvals",
    label: "Aprovações",
    icon: CheckCircle,
    enabled: true,
    settings: {
      autoApprove: false,
      autoApproveThreshold: 0,
      notifyOnPending: true,
      notifyOnApproved: true,
    },
  },
  {
    key: "ranking",
    label: "Ranking",
    icon: Trophy,
    enabled: true,
    settings: {
      showPrizeStore: true,
      rankingPeriod: "monthly",
      showTop: 10,
      showDepartmentRanking: true,
    },
  },
  {
    key: "mural",
    label: "Mural",
    icon: Tv,
    enabled: true,
    settings: {
      autoRotate: true,
      rotationInterval: 10,
      showAnimation: true,
      maxItems: 50,
      publicAccess: false,
    },
  },
  {
    key: "prizeStore",
    label: "Loja de Prêmios",
    icon: Gift,
    enabled: true,
    settings: {
      allowRedemption: true,
      showPriceInCoins: true,
      requireApproval: true,
      maxRedemptionsPerMonth: 5,
      showCategories: true,
      enableNotifications: true,
    },
  },
];

function loadModules(): ModuleConfig[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_MODULES.map((m) => ({ ...m }));
    const saved = JSON.parse(raw) as ModuleConfig[];
    // Merge with defaults to pick up new modules
    return DEFAULT_MODULES.map((def) => {
      const found = saved.find((s) => s.key === def.key);
      return found ? { ...def, ...found, icon: def.icon } : { ...def };
    });
  } catch {
    return DEFAULT_MODULES.map((m) => ({ ...m }));
  }
}

function saveModules(modules: ModuleConfig[]) {
  // Strip icon before saving
  const serializable = modules.map(({ icon, ...rest }) => rest);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
}

// Setting label maps
const SETTING_LABELS: Record<string, string> = {
  showKpis: "Exibir KPIs",
  showChart: "Exibir gráficos",
  showRecentFeedbacks: "Exibir feedbacks recentes",
  refreshInterval: "Intervalo de atualização (s)",
  allowBulkImport: "Permitir importação em massa",
  showPoints: "Exibir pontos",
  defaultView: "Visualização padrão",
  maxPerPage: "Itens por página",
  showCoverImages: "Exibir imagens de capa",
  allowNesting: "Permitir subdepartamentos",
  maxDepartments: "Máximo de departamentos",
  maxValues: "Máximo de valores",
  showBehaviors: "Exibir comportamentos",
  showCampaigns: "Exibir campanhas",
  showMission: "Exibir missão",
  requireValue: "Exigir valor ao enviar",
  minCoins: "Mínimo de moedas",
  maxCoins: "Máximo de moedas",
  defaultCoins: "Moedas padrão",
  allowAnonymous: "Permitir anônimo",
  moderationEnabled: "Moderação ativa",
  autoApprove: "Aprovação automática",
  autoApproveThreshold: "Limite p/ auto-aprovar",
  notifyOnPending: "Notificar pendentes",
  notifyOnApproved: "Notificar aprovados",
  showPrizeStore: "Exibir loja de prêmios",
  rankingPeriod: "Período do ranking",
  showTop: "Top N exibidos",
  showDepartmentRanking: "Ranking por departamento",
  autoRotate: "Rotação automática",
  rotationInterval: "Intervalo de rotação (s)",
  showAnimation: "Animações",
  maxItems: "Máximo de itens",
  publicAccess: "Acesso público",
  allowRedemption: "Permitir resgates",
  showPriceInCoins: "Exibir preço em moedas",
  requireApproval: "Requer aprovação de resgate",
  maxRedemptionsPerMonth: "Resgates máx. por mês",
  showCategories: "Exibir categorias",
  enableNotifications: "Notificar resgates",
};

function SettingField({
  settingKey,
  value,
  onChange,
}: {
  settingKey: string;
  value: string | number | boolean;
  onChange: (v: string | number | boolean) => void;
}) {
  const label = SETTING_LABELS[settingKey] || settingKey;

  if (typeof value === "boolean") {
    return (
      <div className="flex items-center justify-between py-1.5">
        <Label className="text-xs text-foreground">{label}</Label>
        <Switch checked={value} onCheckedChange={(v) => onChange(v)} />
      </div>
    );
  }

  if (settingKey === "defaultView") {
    return (
      <div className="flex items-center justify-between py-1.5 gap-3">
        <Label className="text-xs text-foreground whitespace-nowrap">{label}</Label>
        <Select value={String(value)} onValueChange={(v) => onChange(v)}>
          <SelectTrigger className="w-28 h-7 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="grid">Grid</SelectItem>
            <SelectItem value="list">Lista</SelectItem>
          </SelectContent>
        </Select>
      </div>
    );
  }

  if (settingKey === "rankingPeriod") {
    return (
      <div className="flex items-center justify-between py-1.5 gap-3">
        <Label className="text-xs text-foreground whitespace-nowrap">{label}</Label>
        <Select value={String(value)} onValueChange={(v) => onChange(v)}>
          <SelectTrigger className="w-28 h-7 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="weekly">Semanal</SelectItem>
            <SelectItem value="monthly">Mensal</SelectItem>
            <SelectItem value="yearly">Anual</SelectItem>
          </SelectContent>
        </Select>
      </div>
    );
  }

  if (typeof value === "number") {
    return (
      <div className="flex items-center justify-between py-1.5 gap-3">
        <Label className="text-xs text-foreground whitespace-nowrap">{label}</Label>
        <Input
          type="number"
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-20 h-7 text-xs"
        />
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between py-1.5 gap-3">
      <Label className="text-xs text-foreground whitespace-nowrap">{label}</Label>
      <Input
        value={String(value)}
        onChange={(e) => onChange(e.target.value)}
        className="w-32 h-7 text-xs"
      />
    </div>
  );
}

export function ModuleSettings() {
  const [modules, setModules] = useState<ModuleConfig[]>(loadModules);
  const { toast } = useToast();
  const [expandedKey, setExpandedKey] = useState<string | null>(null);

  const toggleEnabled = (key: string) => {
    setModules((prev) => {
      const next = prev.map((m) => m.key === key ? { ...m, enabled: !m.enabled } : m);
      saveModules(next);
      return next;
    });
  };

  const updateSetting = (moduleKey: string, settingKey: string, value: string | number | boolean) => {
    setModules((prev) => {
      const next = prev.map((m) =>
        m.key === moduleKey
          ? { ...m, settings: { ...m.settings, [settingKey]: value } }
          : m
      );
      saveModules(next);
      return next;
    });
  };

  const handleReset = () => {
    const fresh = DEFAULT_MODULES.map((m) => ({ ...m }));
    setModules(fresh);
    saveModules(fresh);
    toast({ title: "Configurações restauradas", description: "Todos os módulos foram resetados para o padrão." });
  };

  const handleSave = () => {
    saveModules(modules);
    toast({ title: "Configurações salvas!", description: "As configurações dos módulos foram aplicadas." });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Configurações dos Módulos</h2>
          <p className="text-sm text-muted-foreground">Ative, desative e configure cada módulo da plataforma</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleReset}>
            <RotateCcw className="w-3.5 h-3.5 mr-1" /> Restaurar Padrão
          </Button>
          <Button size="sm" onClick={handleSave}>
            <Save className="w-3.5 h-3.5 mr-1" /> Salvar
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {modules.map((mod) => {
          const Icon = mod.icon;
          const expanded = expandedKey === mod.key;
          const settingEntries = Object.entries(mod.settings);

          return (
            <Card
              key={mod.key}
              className={`transition-all ${!mod.enabled ? "opacity-60" : ""}`}
            >
              <CardHeader className="pb-2 cursor-pointer" onClick={() => setExpandedKey(expanded ? null : mod.key)}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Icon className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-sm">{mod.label}</CardTitle>
                      <p className="text-xs text-muted-foreground">
                        {settingEntries.length} configurações
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                    <Badge variant={mod.enabled ? "default" : "secondary"} className="text-xs">
                      {mod.enabled ? "Ativo" : "Inativo"}
                    </Badge>
                    <Switch checked={mod.enabled} onCheckedChange={() => toggleEnabled(mod.key)} />
                  </div>
                </div>
              </CardHeader>

              {expanded && mod.enabled && (
                <CardContent className="pt-0 pb-3">
                  <div className="border-t border-border pt-3 space-y-0.5">
                    {settingEntries.map(([key, val]) => (
                      <SettingField
                        key={key}
                        settingKey={key}
                        value={val}
                        onChange={(v) => updateSetting(mod.key, key, v)}
                      />
                    ))}
                  </div>
                </CardContent>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
