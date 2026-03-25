import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { ModerationEntry } from "@/data/moderationTypes";
import { STATUS_LABELS, STATUS_COLORS, VIOLATION_LABELS } from "@/data/moderationTypes";
import { Shield, User, Calendar, AlertTriangle, CheckCircle, XCircle, Clock } from "lucide-react";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  entry: ModerationEntry | null;
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
}

const statusIcons: Record<string, typeof CheckCircle> = {
  approved: CheckCircle,
  blocked: XCircle,
  review: Clock,
  rejected: XCircle,
};

export function ModerationDetailDialog({ open, onOpenChange, entry, onApprove, onReject }: Props) {
  if (!entry) return null;
  const StatusIcon = statusIcons[entry.status] ?? Shield;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" /> Detalhes da moderação
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-5 py-2">
          {/* Status */}
          <div className="flex items-center gap-3">
            <StatusIcon className={`w-5 h-5 ${entry.status === "approved" ? "text-emerald-600" : entry.status === "blocked" || entry.status === "rejected" ? "text-destructive" : "text-amber-600"}`} />
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold ${STATUS_COLORS[entry.status]}`}>
              {STATUS_LABELS[entry.status]}
            </span>
            <span className="text-xs text-muted-foreground ml-auto">
              Confiança: {Math.round(entry.confidence * 100)}%
            </span>
          </div>

          {/* Author */}
          <div className="flex items-center gap-3 rounded-lg bg-muted/40 p-3">
            <img src={entry.authorAvatar} alt="" className="w-10 h-10 rounded-full" />
            <div>
              <p className="text-sm font-semibold text-foreground">{entry.authorName}</p>
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <User className="w-3 h-3" /> Autor do conteúdo
              </p>
            </div>
            {entry.recipientName && (
              <div className="ml-auto text-right">
                <p className="text-sm font-semibold text-foreground">{entry.recipientName}</p>
                <p className="text-xs text-muted-foreground">Destinatário</p>
              </div>
            )}
          </div>

          {/* Content */}
          <div className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Conteúdo analisado</p>
            <div className="rounded-lg border border-border bg-card p-4">
              <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">{entry.fullContent}</p>
            </div>
          </div>

          {/* Violations */}
          {entry.violations.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-500" /> Violações detectadas
              </p>
              <div className="flex flex-wrap gap-2">
                {entry.violations.map((v) => (
                  <Badge key={v} variant="outline" className="text-xs border-destructive/30 text-destructive">
                    {VIOLATION_LABELS[v]}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Reason */}
          <div className="space-y-1.5">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Motivo</p>
            <p className="text-sm text-foreground">{entry.reason}</p>
          </div>

          {/* Meta */}
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {new Date(entry.analyzedAt).toLocaleString("pt-BR")}
            </span>
            <span className="capitalize">Severidade: {entry.severity}</span>
            <span className="capitalize">Tipo: {entry.contentType === "feedback" ? "Feedback" : entry.contentType}</span>
          </div>
        </div>

        <DialogFooter className="gap-2">
          {entry.status === "review" && onApprove && onReject && (
            <>
              <Button variant="outline" onClick={() => { onReject(entry.id); onOpenChange(false); }} className="gap-1.5 text-destructive hover:text-destructive">
                <XCircle className="w-4 h-4" /> Rejeitar
              </Button>
              <Button onClick={() => { onApprove(entry.id); onOpenChange(false); }} className="gap-1.5">
                <CheckCircle className="w-4 h-4" /> Aprovar
              </Button>
            </>
          )}
          {entry.status !== "review" && (
            <Button variant="outline" onClick={() => onOpenChange(false)}>Fechar</Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
