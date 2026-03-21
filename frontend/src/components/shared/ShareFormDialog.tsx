import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Copy, Check, ExternalLink } from "lucide-react";

interface ShareFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ShareFormDialog({ open, onOpenChange }: ShareFormDialogProps) {
  const [copied, setCopied] = useState(false);

  // Link simulado — será substituído por link real quando o backend estiver pronto
  const formLink = `${window.location.origin}/formulario/colaborador/${crypto.randomUUID().slice(0, 8)}`;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(formLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePreview = () => {
    // Abre uma versão preview do formulário em nova aba (simulado)
    window.open(formLink, "_blank", "noopener");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Enviar formulário</DialogTitle>
          <DialogDescription>
            Compartilhe este link para que o colaborador preencha seus próprios dados de cadastro.
          </DialogDescription>
        </DialogHeader>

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

          <div className="flex flex-col sm:flex-row gap-2">
            <Button variant="outline" className="flex-1" onClick={handlePreview}>
              <ExternalLink className="w-4 h-4 mr-2" />
              Visualizar formulário
            </Button>
            <Button className="flex-1" onClick={handleCopy}>
              <Copy className="w-4 h-4 mr-2" />
              {copied ? "Link copiado!" : "Copiar link"}
            </Button>
          </div>

          <p className="text-xs text-muted-foreground text-center">
            O formulário coleta apenas informações básicas, sem dados sensíveis.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
