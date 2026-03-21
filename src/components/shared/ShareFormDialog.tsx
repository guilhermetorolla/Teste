import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Copy, Check, ExternalLink, ShieldCheck } from "lucide-react";
import { createFormToken, getFormLink } from "@/lib/formTokens";

interface ShareFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  employeeName?: string;
}

export function ShareFormDialog({ open, onOpenChange, employeeName }: ShareFormDialogProps) {
  const [copied, setCopied] = useState(false);
  const [formLink] = useState(() => {
    const token = createFormToken(employeeName);
    return getFormLink(token.token);
  });

  const handleCopy = async () => {
    await navigator.clipboard.writeText(formLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Enviar formulário</DialogTitle>
          <DialogDescription>
            Compartilhe este link único para que o colaborador preencha seus dados cadastrais.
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
      </DialogContent>
    </Dialog>
  );
}
