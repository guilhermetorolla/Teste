import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Copy, Check, ExternalLink, ShieldCheck, Shield, ArrowRight } from "lucide-react";
import { createFormToken, getFormLink } from "@/lib/formTokens";
import { usePermissionStore } from "@/hooks/usePermissionStore";

interface ShareFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  employeeName?: string;
}

export function ShareFormDialog({ open, onOpenChange, employeeName }: ShareFormDialogProps) {
  const [copied, setCopied] = useState(false);
  const [selectedProfileId, setSelectedProfileId] = useState<string>("");
  const [formLink, setFormLink] = useState<string | null>(null);
  const { profiles } = usePermissionStore();

  const handleGenerate = () => {
    const token = createFormToken(employeeName, selectedProfileId || undefined);
    setFormLink(getFormLink(token.token));
  };

  const handleCopy = async () => {
    if (!formLink) return;
    await navigator.clipboard.writeText(formLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClose = (v: boolean) => {
    if (!v) {
      setFormLink(null);
      setSelectedProfileId("");
      setCopied(false);
    }
    onOpenChange(v);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Enviar formulário</DialogTitle>
          <DialogDescription>
            {formLink
              ? "Compartilhe este link único para que o colaborador preencha seus dados cadastrais."
              : "Selecione o perfil de permissão antes de gerar o link."}
          </DialogDescription>
        </DialogHeader>

        {!formLink ? (
          <div className="space-y-4 mt-2">
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-primary" /> Perfil de Permissão
              </Label>
              <Select value={selectedProfileId || "none"} onValueChange={(v) => setSelectedProfileId(v === "none" ? "" : v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um perfil" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Sem perfil (acesso total)</SelectItem>
                  {profiles.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      <div className="flex flex-col">
                        <span>{p.name}</span>
                        <span className="text-[10px] text-muted-foreground">{p.title} · {p.permissions.length} permissões</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-[11px] text-muted-foreground">Define quais módulos e ações o colaborador poderá acessar</p>
            </div>

            <Button className="w-full" onClick={handleGenerate}>
              <ArrowRight className="w-4 h-4 mr-2" />
              Gerar link do formulário
            </Button>
          </div>
        ) : (
          <div className="space-y-4 mt-2">
            <div className="flex items-center gap-2">
              <Input
                readOnly
                value={formLink}
                className="text-sm font-mono bg-muted/50"
                onClick={(e) => (e.target as HTMLInputElement).select()}
              />
              <Button
                size="icon"
                variant={copied ? "default" : "outline"}
                onClick={handleCopy}
                className="shrink-0"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>

            <div className="flex items-center gap-2 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <p className="text-xs">Este link é de <strong>uso único</strong> e expira automaticamente após o preenchimento.</p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => window.open(formLink, "_blank", "noopener")}
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Visualizar formulário
              </Button>
              <Button className="flex-1" onClick={handleCopy}>
                <Copy className="w-4 h-4 mr-2" />
                {copied ? "Link copiado!" : "Copiar link"}
              </Button>
            </div>

            <p className="text-xs text-muted-foreground text-center">
              Envie via e-mail, WhatsApp ou qualquer outro canal.
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
