import { Feedback } from "@/data/types";
import { Coins } from "lucide-react";

interface RecognitionCardProps {
  feedback: Feedback;
  featured?: boolean;
}

export function RecognitionCard({ feedback, featured }: RecognitionCardProps) {
  return (
    <div className={`rounded-xl border border-border bg-card overflow-hidden transition-all hover:shadow-md ${
      featured ? "ring-2 ring-accent shadow-gold" : ""
    }`}>
      <div className="bg-gradient-brand p-4 flex items-center gap-3">
        <img src={feedback.toAvatar} alt={feedback.toName} className="w-12 h-12 rounded-full border-2 border-primary-foreground/30" />
        <div>
          <p className="font-bold text-primary-foreground">{feedback.toName}</p>
          <p className="text-xs text-primary-foreground/70">{feedback.toDepartment}</p>
        </div>
        <div className="ml-auto flex items-center gap-1 bg-card/20 rounded-full px-3 py-1">
          <Coins className="w-4 h-4 text-accent" />
          <span className="font-bold text-primary-foreground text-sm">+{feedback.coins}</span>
        </div>
      </div>
      <div className="p-4">
        <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-light text-primary text-xs font-semibold mb-2">
          {feedback.valueName}
        </span>
        <p className="text-sm text-foreground/80 leading-relaxed">{feedback.message}</p>
        <div className="mt-3 pt-3 border-t border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src={feedback.fromAvatar} alt={feedback.fromName} className="w-6 h-6 rounded-full" />
            <span className="text-xs text-muted-foreground">por {feedback.fromName}</span>
          </div>
          <span className="text-xs text-muted-foreground">
            {new Date(feedback.createdAt).toLocaleDateString("pt-BR")}
          </span>
        </div>
      </div>
    </div>
  );
}
