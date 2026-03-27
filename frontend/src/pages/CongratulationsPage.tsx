import { useParams, Link } from "react-router-dom";
import { useFeedback } from "@/hooks/api/useFeedbacks";
import { Coins, ArrowLeft, Heart, Sparkles } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function CongratulationsPage() {
  const { id } = useParams<{ id: string }>();
  const { data: feedback, isLoading } = useFeedback(id);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-brand flex items-center justify-center p-6">
        <Skeleton className="w-full max-w-lg h-96 rounded-2xl bg-white/10" />
      </div>
    );
  }

  if (!feedback) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-muted-foreground">Reconhecimento não encontrado.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-brand flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 rounded-full bg-accent/30 animate-pulse"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${2 + Math.random() * 3}s`,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 text-center max-w-lg mx-auto">
        <Link to="/mural" className="inline-flex items-center gap-1 text-primary-foreground/70 hover:text-primary-foreground text-sm mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Voltar ao mural
        </Link>

        <div className="flex justify-center mb-2">
          <Sparkles className="w-8 h-8 text-accent animate-pulse" />
        </div>
        <p className="text-primary-foreground/70 text-sm font-medium uppercase tracking-widest mb-6">Reconhecimento</p>

        <img
          src={feedback.toAvatar}
          alt={feedback.toName}
          className="w-28 h-28 rounded-full border-4 border-accent mx-auto mb-6 shadow-gold"
        />

        <h1 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-2">
          Parabéns, {feedback.toName.split(" ")[0]}!
        </h1>
        <p className="text-primary-foreground/70 mb-6">{feedback.toDepartment}</p>

        <div className="bg-card/10 backdrop-blur-sm rounded-2xl p-6 mb-6 border border-primary-foreground/10">
          <p className="text-primary-foreground/90 text-lg leading-relaxed italic">
            "{feedback.message}"
          </p>
          <p className="text-primary-foreground/50 text-sm mt-4">— {feedback.fromName}</p>
        </div>

        <div className="flex items-center justify-center gap-6">
          <div className="flex items-center gap-2 bg-card/10 rounded-xl px-5 py-3 backdrop-blur-sm border border-primary-foreground/10">
            <Heart className="w-5 h-5 text-accent" />
            <span className="text-primary-foreground font-semibold">{feedback.valueName}</span>
          </div>
          <div className="flex items-center gap-2 bg-gradient-gold rounded-xl px-5 py-3 shadow-gold">
            <Coins className="w-5 h-5 text-gold-foreground" />
            <span className="text-gold-foreground font-bold text-lg">+{feedback.coins}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
