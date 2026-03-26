import { useRef, type ChangeEvent } from "react";
import { useBrandingStore } from "@/hooks/useBrandingStore";
import { DEFAULT_BRANDING, type BrandingConfig } from "@/data/brandingTypes";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Palette, Type, Image, Upload, RotateCcw, Save, Monitor,
  Heart, LayoutDashboard, Users, MessageSquare, Eye,
  Building2, Trophy, CheckCircle, Bell, Search, Plus, LogOut,
} from "lucide-react";

function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="relative">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-9 h-9 rounded-lg border border-border cursor-pointer appearance-none bg-transparent p-0"
          style={{ WebkitAppearance: "none" }}
        />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground">{label}</p>
        <p className="text-xs text-muted-foreground font-mono">{value}</p>
      </div>
    </div>
  );
}

function ImageUpload({
  label,
  description,
  value,
  onChange,
}: {
  label: string;
  description: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const ref = useRef<HTMLInputElement>(null);

  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => onChange(reader.result as string);
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-2">
      <Label className="text-sm">{label}</Label>
      <p className="text-xs text-muted-foreground">{description}</p>
      <div className="flex items-center gap-3">
        {value ? (
          <img src={value} alt={label} className="w-12 h-12 rounded-lg object-contain border border-border bg-muted" />
        ) : (
          <div className="w-12 h-12 rounded-lg border-2 border-dashed border-border flex items-center justify-center bg-muted/50">
            <Image className="w-5 h-5 text-muted-foreground" />
          </div>
        )}
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => ref.current?.click()}>
            <Upload className="w-3.5 h-3.5 mr-1" /> Upload
          </Button>
          {value && (
            <Button variant="ghost" size="sm" onClick={() => onChange("")}>
              Remover
            </Button>
          )}
        </div>
      </div>
      <input ref={ref} type="file" accept="image/*" className="hidden" onChange={handleFile} />
    </div>
  );
}

// Full app preview — sidebar + topbar + page content
function FullAppPreview({ config }: { config: BrandingConfig }) {
  const sidebarItems = [
    { icon: LayoutDashboard, label: "Dashboard", active: true },
    { icon: Users, label: "Colaboradores" },
    { icon: Building2, label: "Departamentos" },
    { icon: Heart, label: "Cultura" },
    { icon: MessageSquare, label: "Feedbacks" },
    { icon: CheckCircle, label: "Aprovações" },
    { icon: Trophy, label: "Ranking" },
  ];

  return (
    <div className="rounded-xl border border-border overflow-hidden shadow-sm" style={{ background: config.colorBackground }}>
      <div className="flex h-[520px]">
        {/* Mini sidebar */}
        <div className="w-44 flex-shrink-0 flex flex-col" style={{ background: config.sidebarBackground }}>
          {/* Sidebar header */}
          <div className="px-3 py-3 border-b flex items-center gap-2" style={{ borderColor: config.sidebarAccent }}>
            {config.logoIconUrl ? (
              <img src={config.logoIconUrl} alt="" className="w-6 h-6 rounded-md object-contain" />
            ) : (
              <div className="w-6 h-6 rounded-md flex items-center justify-center" style={{ background: config.sidebarPrimary }}>
                <Heart className="w-3 h-3" style={{ color: config.sidebarBackground }} />
              </div>
            )}
            <div className="min-w-0">
              <p className="text-[10px] font-bold truncate" style={{ color: config.sidebarForeground }}>
                {config.platformName || "Reconhece"}
              </p>
              <p className="text-[8px] truncate" style={{ color: config.sidebarForeground, opacity: 0.5 }}>
                {config.slogan || "Plataforma"}
              </p>
            </div>
          </div>

          {/* Nav items */}
          <div className="flex-1 px-2 py-2 space-y-0.5 overflow-y-auto">
            <p className="text-[8px] uppercase tracking-wider px-2 mb-1" style={{ color: config.sidebarForeground, opacity: 0.35 }}>Menu</p>
            {sidebarItems.map((item) => (
              <div
                key={item.label}
                className="flex items-center gap-1.5 px-2 py-1.5 rounded-md"
                style={{
                  background: item.active ? config.sidebarAccent : "transparent",
                  color: item.active ? config.sidebarPrimary : config.sidebarForeground,
                  fontWeight: item.active ? 600 : 400,
                  fontSize: "10px",
                }}
              >
                <item.icon className="w-3 h-3 flex-shrink-0" />
                <span className="truncate">{item.label}</span>
              </div>
            ))}
          </div>

          {/* Sidebar footer */}
          <div className="px-3 py-2 border-t flex items-center gap-2" style={{ borderColor: config.sidebarAccent }}>
            <div className="w-5 h-5 rounded-full" style={{ background: config.sidebarAccent }} />
            <div className="min-w-0">
              <p className="text-[9px] font-medium truncate" style={{ color: config.sidebarForeground }}>Admin User</p>
              <p className="text-[7px] truncate" style={{ color: config.sidebarForeground, opacity: 0.5 }}>admin@empresa.com</p>
            </div>
          </div>
        </div>

        {/* Main content area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Topbar */}
          <div className="h-9 border-b flex items-center px-3 gap-2 flex-shrink-0" style={{ background: config.colorBackground, borderColor: config.colorSecondary }}>
            <div className="flex-1 max-w-[140px]">
              <div className="flex items-center gap-1 px-2 py-1 rounded text-[9px]" style={{ background: config.colorSecondary, color: config.colorTextPrimary, opacity: 0.5 }}>
                <Search className="w-2.5 h-2.5" /> Buscar...
              </div>
            </div>
            <div className="ml-auto flex items-center gap-1.5">
              <button className="flex items-center gap-1 px-2 py-1 rounded text-[8px] font-medium" style={{ background: config.colorButton, color: config.colorButtonText }}>
                <Plus className="w-2.5 h-2.5" /> Novo Feedback
              </button>
              <Bell className="w-3 h-3" style={{ color: config.colorTextPrimary, opacity: 0.4 }} />
              <div className="w-5 h-5 rounded-full" style={{ background: config.colorSecondary }} />
            </div>
          </div>

          {/* Page content mock */}
          <div className="flex-1 p-3 overflow-y-auto">
            <p className="text-[11px] font-semibold mb-0.5" style={{ color: config.colorTextPrimary }}>Dashboard</p>
            <p className="text-[8px] mb-3" style={{ color: config.colorTextPrimary, opacity: 0.5 }}>Visão geral da plataforma</p>

            {/* KPI cards row */}
            <div className="grid grid-cols-3 gap-2 mb-3">
              {["Colaboradores", "Feedbacks", "Pontos"].map((label, i) => (
                <div key={label} className="rounded-lg p-2 border" style={{ background: `${config.colorBackground}`, borderColor: config.colorSecondary }}>
                  <p className="text-[7px] mb-0.5" style={{ color: config.colorTextPrimary, opacity: 0.5 }}>{label}</p>
                  <p className="text-sm font-bold" style={{ color: config.colorPrimary }}>{[42, 128, "3.2k"][i]}</p>
                </div>
              ))}
            </div>

            {/* Chart placeholder */}
            <div className="rounded-lg border p-2 mb-3" style={{ borderColor: config.colorSecondary }}>
              <p className="text-[8px] font-medium mb-2" style={{ color: config.colorTextPrimary }}>Reconhecimentos por mês</p>
              <div className="flex items-end gap-1 h-14">
                {[40, 65, 50, 80, 60, 75, 90, 55, 70, 85, 95, 60].map((h, i) => (
                  <div key={i} className="flex-1 rounded-t" style={{ height: `${h}%`, background: i === 10 ? config.colorAccent : config.colorPrimary, opacity: i === 10 ? 1 : 0.6 }} />
                ))}
              </div>
              <div className="flex justify-between mt-1">
                {["Jan", "", "", "", "", "", "", "", "", "", "", "Dez"].map((m, i) => (
                  <span key={i} className="text-[6px]" style={{ color: config.colorTextPrimary, opacity: 0.3 }}>{m}</span>
                ))}
              </div>
            </div>

            {/* Table placeholder */}
            <div className="rounded-lg border overflow-hidden" style={{ borderColor: config.colorSecondary }}>
              <div className="px-2 py-1.5 border-b" style={{ background: config.colorSecondary, borderColor: config.colorSecondary }}>
                <p className="text-[8px] font-medium" style={{ color: config.colorTextPrimary }}>Últimos reconhecimentos</p>
              </div>
              {[1, 2, 3].map((row) => (
                <div key={row} className="flex items-center gap-2 px-2 py-1.5 border-b last:border-0" style={{ borderColor: config.colorSecondary }}>
                  <div className="w-4 h-4 rounded-full" style={{ background: config.colorAccent, opacity: 0.3 }} />
                  <div className="flex-1">
                    <div className="h-1.5 rounded-full w-16" style={{ background: config.colorTextPrimary, opacity: 0.15 }} />
                  </div>
                  <div className="h-1.5 rounded-full w-8" style={{ background: config.colorPrimary, opacity: 0.2 }} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function BrandingSettings() {
  const { config, updateConfig, resetToDefault } = useBrandingStore();
  const { toast } = useToast();

  const handleSave = () => {
    toast({ title: "Identidade visual salva!", description: "As alterações foram aplicadas em toda a plataforma." });
  };

  const handleReset = () => {
    resetToDefault();
    toast({ title: "Padrão restaurado", description: "A identidade visual foi restaurada para o padrão." });
  };

  return (
    <div className="space-y-6">
      {/* Actions bar */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Identidade Visual (White Label)</h2>
          <p className="text-sm text-muted-foreground">Personalize a aparência da plataforma para sua empresa</p>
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

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Left column: LIVE PREVIEW */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-1">
            <Eye className="w-4 h-4 text-primary" />
            <span className="text-sm font-semibold text-foreground">Pré-visualização em tempo real</span>
            <Badge variant="secondary" className="text-xs">Live</Badge>
          </div>
          <div className="sticky top-20">
            <FullAppPreview config={config} />

            {/* Color swatches */}
            <div className="mt-3 flex gap-1.5 flex-wrap">
              {[
                { label: "Primária", color: config.colorPrimary },
                { label: "Secundária", color: config.colorSecondary },
                { label: "Destaque", color: config.colorAccent },
                { label: "Fundo", color: config.colorBackground },
                { label: "Botão", color: config.colorButton },
                { label: "Sidebar", color: config.sidebarBackground },
              ].map((c) => (
                <div key={c.label} className="flex items-center gap-1.5 bg-card rounded-full px-2 py-1 border border-border">
                  <div className="w-3 h-3 rounded-full border border-border" style={{ background: c.color }} />
                  <span className="text-[10px] text-muted-foreground">{c.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right column: settings */}
        <div className="space-y-5">
          {/* Identity */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Type className="w-4 h-4 text-primary" /> Identidade
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs">Nome da Plataforma</Label>
                  <Input
                    value={config.platformName}
                    onChange={(e) => updateConfig({ platformName: e.target.value })}
                    placeholder="Nome da empresa"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Slogan / Subtítulo</Label>
                  <Input
                    value={config.slogan}
                    onChange={(e) => updateConfig({ slogan: e.target.value })}
                    placeholder="Ex: Plataforma de Cultura"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Logos */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Image className="w-4 h-4 text-primary" /> Logos e Imagens
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <ImageUpload
                  label="Logo Principal"
                  description="Exibida no sidebar e header. Recomendado: 200x50px"
                  value={config.logoUrl}
                  onChange={(v) => updateConfig({ logoUrl: v })}
                />
                <ImageUpload
                  label="Logo Reduzida / Ícone"
                  description="Versão quadrada. Recomendado: 40x40px"
                  value={config.logoIconUrl}
                  onChange={(v) => updateConfig({ logoIconUrl: v })}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <ImageUpload
                  label="Favicon"
                  description="Ícone da aba do navegador. Recomendado: 32x32px"
                  value={config.faviconUrl}
                  onChange={(v) => updateConfig({ faviconUrl: v })}
                />
                <ImageUpload
                  label="Imagem de Login / Capa"
                  description="Imagem institucional da tela de login"
                  value={config.loginCoverUrl}
                  onChange={(v) => updateConfig({ loginCoverUrl: v })}
                />
              </div>
            </CardContent>
          </Card>

          {/* Colors */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Palette className="w-4 h-4 text-primary" /> Cores Principais
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <ColorField label="Primária" value={config.colorPrimary} onChange={(v) => updateConfig({ colorPrimary: v })} />
                <ColorField label="Secundária" value={config.colorSecondary} onChange={(v) => updateConfig({ colorSecondary: v })} />
                <ColorField label="Destaque" value={config.colorAccent} onChange={(v) => updateConfig({ colorAccent: v })} />
                <ColorField label="Fundo" value={config.colorBackground} onChange={(v) => updateConfig({ colorBackground: v })} />
                <ColorField label="Texto Principal" value={config.colorTextPrimary} onChange={(v) => updateConfig({ colorTextPrimary: v, colorForeground: v })} />
                <ColorField label="Botões" value={config.colorButton} onChange={(v) => updateConfig({ colorButton: v })} />
                <ColorField label="Texto Botões" value={config.colorButtonText} onChange={(v) => updateConfig({ colorButtonText: v })} />
              </div>
            </CardContent>
          </Card>

          {/* Sidebar colors */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Monitor className="w-4 h-4 text-primary" /> Cores do Sidebar
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <ColorField label="Fundo" value={config.sidebarBackground} onChange={(v) => updateConfig({ sidebarBackground: v })} />
                <ColorField label="Texto" value={config.sidebarForeground} onChange={(v) => updateConfig({ sidebarForeground: v })} />
                <ColorField label="Ativo" value={config.sidebarPrimary} onChange={(v) => updateConfig({ sidebarPrimary: v })} />
                <ColorField label="Hover" value={config.sidebarAccent} onChange={(v) => updateConfig({ sidebarAccent: v })} />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
