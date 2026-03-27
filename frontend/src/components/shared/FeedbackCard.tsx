import { Feedback } from "@/data/types";
import { Coins, Clock, CheckCircle, XCircle } from "lucide-react";

interface FeedbackCardProps {
  feedback: Feedback;
  showActions?: boolean;
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
}

const statusConfig = {
  pending: { label: "Pendente", icon: Clock, class: "bg-gold-light text-accent-foreground" },
  approved: { label: "Aprovado", icon: CheckCircle, class: "bg-emerald-light text-primary" },
  rejected: { label: "Rejeitado", icon: XCircle, class: "bg-destructive/10 text-destructive" },
};

export function FeedbackCard({ feedback, showActions, onApprove, onReject }: FeedbackCardProps) {
  const status = statusConfig[feedback.status];
  const StatusIcon = status.icon;

  return (
    <div className="bg-card border border-border rounded-xl p-5 hover:shadow-sm transition-all">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <img src={feedback.toAvatar} alt={feedback.toName} className="w-10 h-10 rounded-full bg-muted flex-shrink-0" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="font-semibold text-sm text-foreground">{feedback.toName}</p>
              <span className="text-xs text-muted-foreground">•</span>
              <span className="text-xs text-muted-foreground">{feedback.toDepartment}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              por <span className="font-medium text-foreground/70">{feedback.fromName}</span>
            </p>
            <p className="text-sm text-foreground/80 mt-2 line-clamp-2">{feedback.message}</p>
            <div className="flex items-center gap-3 mt-3 flex-wrap">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-muted text-xs font-medium text-muted-foreground">
                {feedback.valueName}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-accent-foreground">
                <Coins className="w-3.5 h-3.5 text-accent" /> {feedback.coins}
              </span>
              <span className="text-xs text-muted-foreground">
                {new Date(feedback.createdAt).toLocaleDateString("pt-BR")}
              </span>
            </div>
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
          <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${status.class}`}>
            <StatusIcon className="w-3 h-3" /> {status.label}
          </span>
          {showActions && feedback.status === "pending" && (
            <div className="flex gap-1.5 mt-2">
              <button
                onClick={() => onApprove?.(feedback.id)}
                className="px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:opacity-90 transition-opacity"
              >
                Aprovar
              </button>
              <button
                onClick={() => onReject?.(feedback.id)}
                className="px-3 py-1.5 rounded-lg bg-destructive/10 text-destructive text-xs font-medium hover:bg-destructive/20 transition-colors"
              >
                Rejeitar
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
