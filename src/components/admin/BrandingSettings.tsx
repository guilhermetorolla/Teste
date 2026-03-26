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

// Sidebar mini-preview
function SidebarPreview({ config }: { config: BrandingConfig }) {
  const items = [
    { icon: LayoutDashboard, label: "Dashboard" },
    { icon: Users, label: "Colaboradores" },
    { icon: MessageSquare, label: "Feedbacks" },
  ];
  return (
    <div
      className="w-full rounded-xl overflow-hidden border border-border"
      style={{ background: config.sidebarBackground }}
    >
      <div className="px-4 py-3 border-b flex items-center gap-2" style={{ borderColor: config.sidebarAccent }}>
        {config.logoIconUrl ? (
          <img src={config.logoIconUrl} alt="" className="w-7 h-7 rounded-md object-contain" />
        ) : (
          <div className="w-7 h-7 rounded-md flex items-center justify-center" style={{ background: config.sidebarPrimary }}>
            <Heart className="w-3.5 h-3.5" style={{ color: config.sidebarBackground }} />
          </div>
        )}
        <div>
          <p className="text-xs font-bold" style={{ color: config.sidebarForeground }}>
            {config.platformName || "Reconhece"}
          </p>
          <p className="text-[10px]" style={{ color: config.sidebarForeground, opacity: 0.5 }}>
            {config.slogan || "Plataforma"}
          </p>
        </div>
      </div>
      <div className="px-3 py-2 space-y-0.5">
        {items.map((item, i) => (
          <div
            key={item.label}
            className="flex items-center gap-2 px-2 py-1.5 rounded-md text-xs"
            style={{
              background: i === 0 ? config.sidebarAccent : "transparent",
              color: i === 0 ? config.sidebarPrimary : config.sidebarForeground,
              fontWeight: i === 0 ? 600 : 400,
            }}
          >
            <item.icon className="w-3.5 h-3.5" />
            {item.label}
          </div>
        ))}
      </div>
    </div>
  );
}

// Button preview
function ButtonPreview({ config }: { config: BrandingConfig }) {
  return (
    <div className="flex gap-2 items-center">
      <button
        className="px-4 py-2 rounded-lg text-sm font-medium shadow-sm transition-opacity hover:opacity-90"
        style={{ background: config.colorButton, color: config.colorButtonText }}
      >
        Botão Primário
      </button>
      <button
        className="px-4 py-2 rounded-lg text-sm font-medium border transition-colors hover:opacity-80"
        style={{ borderColor: config.colorPrimary, color: config.colorPrimary }}
      >
        Secundário
      </button>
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column: settings */}
        <div className="lg:col-span-2 space-y-5">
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
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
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
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <ColorField label="Fundo" value={config.sidebarBackground} onChange={(v) => updateConfig({ sidebarBackground: v })} />
                <ColorField label="Texto" value={config.sidebarForeground} onChange={(v) => updateConfig({ sidebarForeground: v })} />
                <ColorField label="Ativo" value={config.sidebarPrimary} onChange={(v) => updateConfig({ sidebarPrimary: v })} />
                <ColorField label="Hover" value={config.sidebarAccent} onChange={(v) => updateConfig({ sidebarAccent: v })} />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right column: preview */}
        <div className="space-y-5">
          <Card className="sticky top-20">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Eye className="w-4 h-4 text-primary" /> Pré-visualização
                <Badge variant="secondary" className="text-xs ml-auto">Em tempo real</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-xs text-muted-foreground mb-2">Sidebar</p>
                <SidebarPreview config={config} />
              </div>

              <div>
                <p className="text-xs text-muted-foreground mb-2">Botões</p>
                <ButtonPreview config={config} />
              </div>

              <div>
                <p className="text-xs text-muted-foreground mb-2">Cores aplicadas</p>
                <div className="flex gap-1.5 flex-wrap">
                  {[
                    { label: "Primária", color: config.colorPrimary },
                    { label: "Secundária", color: config.colorSecondary },
                    { label: "Destaque", color: config.colorAccent },
                    { label: "Fundo", color: config.colorBackground },
                    { label: "Botão", color: config.colorButton },
                    { label: "Sidebar", color: config.sidebarBackground },
                  ].map((c) => (
                    <div key={c.label} className="flex items-center gap-1.5">
                      <div className="w-4 h-4 rounded-full border border-border" style={{ background: c.color }} />
                      <span className="text-[10px] text-muted-foreground">{c.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div
                className="rounded-lg p-3 border"
                style={{ background: config.colorBackground, borderColor: config.colorSecondary }}
              >
                <p className="text-xs font-medium mb-1" style={{ color: config.colorForeground }}>
                  {config.platformName || "Reconhece"}
                </p>
                <p className="text-[10px]" style={{ color: config.colorForeground, opacity: 0.6 }}>
                  {config.slogan || "Plataforma de Cultura"}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
