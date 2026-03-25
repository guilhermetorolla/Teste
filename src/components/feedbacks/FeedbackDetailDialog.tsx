import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Coins, Calendar, Eye, EyeOff, ArrowRight, Heart } from "lucide-react";
import { FEEDBACK_TYPES, type FeedbackEntry } from "@/data/feedbackTypes";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  feedback: FeedbackEntry | null;
}

export function FeedbackDetailDialog({ open, onOpenChange, feedback }: Props) {
  if (!feedback) return null;
  const typeInfo = FEEDBACK_TYPES.find((t) => t.value === feedback.type);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg">{feedback.title}</DialogTitle>
          <DialogDescription className="flex items-center gap-1.5">
            {typeInfo && <span>{typeInfo.icon}</span>}
            {typeInfo?.label}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-2">
          {/* From → To */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <img src={feedback.fromAvatar} alt="" className="w-9 h-9 rounded-full border border-border" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground truncate">{feedback.fromName}</p>
                <p className="text-xs text-muted-foreground truncate">{feedback.fromDepartment}</p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-muted-foreground shrink-0" />
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <img src={feedback.toAvatar} alt="" className="w-9 h-9 rounded-full border border-border" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground truncate">{feedback.toName}</p>
                <p className="text-xs text-muted-foreground truncate">{feedback.toDepartment}</p>
              </div>
            </div>
          </div>

          {/* Coins & Value */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2 bg-accent/10 rounded-xl px-4 py-3">
              <Coins className="w-5 h-5 text-accent" />
              <span className="text-lg font-bold text-accent-foreground">+{feedback.coins} coins</span>
            </div>
            {feedback.linkedValueTitle && (
              <div className="flex items-center gap-2 bg-primary/10 rounded-xl px-4 py-3">
                <Heart className="w-4 h-4 text-primary" />
                <span className="text-sm font-semibold text-primary">{feedback.linkedValueTitle}</span>
              </div>
            )}
          </div>

          {/* Message */}
          <div className="bg-muted/40 rounded-xl p-4">
            <p className="text-sm text-foreground leading-relaxed">{feedback.message}</p>
          </div>

          {/* Meta */}
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {new Date(feedback.createdAt).toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" })}
            </span>
            <span className="flex items-center gap-1">
              {feedback.visibility === "public" ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              {feedback.visibility === "public" ? "Público" : "Privado"}
            </span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
