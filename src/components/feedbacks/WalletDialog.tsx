import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Coins, ArrowDownLeft, ArrowUpRight, Wallet } from "lucide-react";
import type { WalletEntry } from "@/data/feedbackTypes";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  balance: number;
  totalReceived: number;
  totalSent: number;
  entries: WalletEntry[];
}

export function WalletDialog({ open, onOpenChange, balance, totalReceived, totalSent, entries }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Wallet className="w-5 h-5 text-accent" /> Minha Carteira
          </DialogTitle>
          <DialogDescription>Resumo de coins recebidas e enviadas.</DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-3 gap-3 py-3">
          <div className="bg-accent/10 rounded-xl p-3 text-center">
            <Coins className="w-5 h-5 text-accent mx-auto mb-1" />
            <p className="text-xl font-bold text-accent-foreground">{balance}</p>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">Saldo</p>
          </div>
          <div className="bg-emerald-light rounded-xl p-3 text-center">
            <ArrowDownLeft className="w-5 h-5 text-primary mx-auto mb-1" />
            <p className="text-xl font-bold text-foreground">{totalReceived}</p>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">Recebidas</p>
          </div>
          <div className="bg-secondary rounded-xl p-3 text-center">
            <ArrowUpRight className="w-5 h-5 text-muted-foreground mx-auto mb-1" />
            <p className="text-xl font-bold text-foreground">{totalSent}</p>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">Enviadas</p>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Histórico</p>
          {entries.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">Nenhuma movimentação ainda.</p>
          ) : (
            <div className="space-y-1.5 max-h-64 overflow-y-auto">
              {entries.map((e) => (
                <div key={e.id} className="flex items-center gap-3 rounded-lg border border-border p-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${e.type === "received" ? "bg-emerald-light" : "bg-secondary"}`}>
                    {e.type === "received"
                      ? <ArrowDownLeft className="w-4 h-4 text-primary" />
                      : <ArrowUpRight className="w-4 h-4 text-muted-foreground" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {e.type === "received" ? `De ${e.fromName}` : `Para ${e.toName}`}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(e.createdAt).toLocaleDateString("pt-BR")}
                    </p>
                  </div>
                  <span className={`text-sm font-bold ${e.type === "received" ? "text-primary" : "text-muted-foreground"}`}>
                    {e.type === "received" ? "+" : "-"}{e.coins}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
