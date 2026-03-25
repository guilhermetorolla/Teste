import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { useFeedbackStore } from "@/hooks/useFeedbackStore";
import { useMuralStore } from "@/hooks/useMuralStore";
import { MuralConfigDialog } from "@/components/mural/MuralConfigDialog";
import { AppLayout } from "@/components/layout/AppLayout";
import { FEEDBACK_TYPES, type FeedbackEntry } from "@/data/feedbackTypes";
import { playRecognitionChime, playApplause } from "@/lib/notificationSound";
import {
  Coins, Heart, Settings, Maximize, Minimize, Trophy,
  Zap, Clock, MessageSquare, Sparkles, Volume2, VolumeX,
  PartyPopper,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function MuralPage() {
  const { feedbacks } = useFeedbackStore();
  const { config, updateConfig, filteredFeedbacks, newFeedback, automationEvents } = useMuralStore(feedbacks);

  const [configOpen, setConfigOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [clock, setClock] = useState(new Date());
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showCelebration, setShowCelebration] = useState(false);
  const prevNewFbRef = useRef<string | null>(null);

  // Clock tick
  useEffect(() => {
    const t = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // Carousel rotation
  useEffect(() => {
    if (filteredFeedbacks.length <= 1) return;
    const t = setInterval(() => {
      setCarouselIndex((i) => (i + 1) % Math.min(filteredFeedbacks.length, 5));
    }, config.carouselInterval * 1000);
    return () => clearInterval(t);
  }, [filteredFeedbacks.length, config.carouselInterval]);

  // Play sound + trigger celebration on new feedback
  useEffect(() => {
    if (newFeedback && newFeedback.id !== prevNewFbRef.current) {
      prevNewFbRef.current = newFeedback.id;
      if (soundEnabled && config.enableEffects) {
        playRecognitionChime();
        setTimeout(() => playApplause(), 600);
      }
      setShowCelebration(true);
      setTimeout(() => setShowCelebration(false), config.highlightDuration * 1000);
    }
  }, [newFeedback?.id]);

  // Fullscreen toggle
  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  }, []);

  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", handler);
    return () => document.removeEventListener("fullscreenchange", handler);
  }, []);

  const departments = useMemo(() => {
    const set = new Set<string>();
    feedbacks.forEach((f) => { set.add(f.toDepartment); set.add(f.fromDepartment); });
    return Array.from(set).sort();
  }, [feedbacks]);

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayFeedbacks = filteredFeedbacks.filter((f) => f.createdAt.slice(0, 10) === todayStr);
  const todayCoins = todayFeedbacks.reduce((s, f) => s + f.coins, 0);

  const quickRanking = useMemo(() => {
    const map: Record<string, { name: string; avatar: string; coins: number }> = {};
    filteredFeedbacks.forEach((f) => {
      if (!map[f.toId]) map[f.toId] = { name: f.toName, avatar: f.toAvatar, coins: 0 };
      map[f.toId].coins += f.coins;
    });
    return Object.values(map).sort((a, b) => b.coins - a.coins).slice(0, 5);
  }, [filteredFeedbacks]);

  const isEmpty = filteredFeedbacks.length === 0;
  const carouselFb = filteredFeedbacks[carouselIndex] ?? filteredFeedbacks[0];
  const highlightFb = newFeedback ?? carouselFb;
  const isNewHighlight = !!newFeedback;

  return (
    <AppLayout>
    <div className="min-h-[calc(100vh-4rem)] bg-background relative overflow-x-hidden">
      {/* ── Celebration overlay ── */}
      {showCelebration && config.enableEffects && <CelebrationOverlay />}

      {/* ── Top bar ── */}
      <div className="relative z-20 flex items-center justify-between px-6 py-3 border-b border-border/30 bg-card/80 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center shadow-md">
            <Sparkles className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-foreground tracking-tight">Mural de Reconhecimento</h1>
            <p className="text-xs text-muted-foreground">
              {config.departmentFilter === "all" ? "Todos os setores" : config.departmentFilter}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {config.enableAutomation && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-semibold animate-[pulse_3s_ease-in-out_infinite]">
              <Zap className="w-3.5 h-3.5" /> Automação ativa
            </div>
          )}
          {config.showClock && (
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground font-mono tabular-nums">
              <Clock className="w-3.5 h-3.5" />
              {clock.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
            </div>
          )}
          <Button variant="ghost" size="sm" onClick={() => setSoundEnabled((v) => !v)} className="h-8 w-8 p-0">
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setConfigOpen(true)} className="h-8 w-8 p-0">
            <Settings className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={toggleFullscreen} className="h-8 w-8 p-0">
            {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      {isEmpty ? (
        <div className="flex flex-col items-center justify-center min-h-[80vh] text-center px-8">
          <div className="w-28 h-28 rounded-3xl bg-primary/10 flex items-center justify-center mb-6 animate-[pulse_3s_ease-in-out_infinite]">
            <Sparkles className="w-14 h-14 text-primary" />
          </div>
          <h2 className="text-4xl font-bold text-foreground mb-3">Aguardando reconhecimentos</h2>
          <p className="text-xl text-muted-foreground max-w-lg mb-4">{config.institutionalMessage}</p>
          <p className="text-sm text-muted-foreground">Envie o primeiro feedback para ver o mural ganhar vida.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-0 min-h-[calc(100vh-57px)] relative z-10">
          {/* ── Main area ── */}
          <div className="flex flex-col p-6 gap-5">
            {/* Stats */}
            <div className="grid grid-cols-3 gap-3">
              <StatCard icon={MessageSquare} value={todayFeedbacks.length} label="Feedbacks hoje" color="text-primary" bg="bg-primary/10" />
              <StatCard icon={Coins} value={todayCoins} label="Coins hoje" color="text-accent" bg="bg-accent/10" />
              <StatCard icon={Trophy} value={filteredFeedbacks.length} label="Total geral" color="text-primary" bg="bg-primary/10" />
            </div>

            {/* Highlight */}
            {highlightFb && (
              <HighlightCard feedback={highlightFb} isNew={isNewHighlight} enableEffects={config.enableEffects} />
            )}

            {/* Institutional message */}
            {config.institutionalMessage && (
              <div className="rounded-xl bg-muted/30 border border-border/40 px-6 py-3 text-center">
                <p className="text-sm text-muted-foreground italic">{config.institutionalMessage}</p>
              </div>
            )}
          </div>

          {/* ── Sidebar ── */}
          <div className="border-l border-border/30 bg-card/40 backdrop-blur-sm flex flex-col">
            {/* Ranking */}
            <div className="p-4 border-b border-border/30">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5">
                <Trophy className="w-3.5 h-3.5" /> Ranking
              </h3>
              <div className="space-y-2">
                {quickRanking.map((u, i) => (
                  <div key={u.name} className="flex items-center gap-2.5 group">
                    <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-transform group-hover:scale-110 ${
                      i === 0 ? "bg-amber-100 text-amber-700 shadow-sm" :
                      i === 1 ? "bg-slate-100 text-slate-600" :
                      i === 2 ? "bg-orange-100 text-orange-700" :
                      "bg-muted text-muted-foreground"
                    }`}>{i + 1}</span>
                    <img src={u.avatar} alt="" className="w-8 h-8 rounded-full border border-border" />
                    <span className="text-sm text-foreground flex-1 truncate font-medium">{u.name}</span>
                    <span className="text-xs font-bold text-foreground flex items-center gap-0.5">
                      <Coins className="w-3 h-3 text-accent" />{u.coins}
                    </span>
                  </div>
                ))}
                {quickRanking.length === 0 && <p className="text-xs text-muted-foreground">Sem dados ainda</p>}
              </div>
            </div>

            {/* Feed */}
            <div className="flex-1 overflow-y-auto p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Últimos reconhecimentos</h3>
              <div className="space-y-3">
                {[...filteredFeedbacks]
                  .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                  .slice(0, config.historyLimit)
                  .map((fb, idx) => (
                    <FeedItem key={fb.id} feedback={fb} isNew={fb.id === newFeedback?.id} index={idx} />
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <MuralConfigDialog open={configOpen} onClose={() => setConfigOpen(false)} config={config} onSave={updateConfig} departments={departments} />
    </div>
    </AppLayout>
  );
}

// ─────────────────────────────────────────────────
// Stat Card
// ─────────────────────────────────────────────────

function StatCard({ icon: Icon, value, label, color, bg }: { icon: typeof Coins; value: number; label: string; color: string; bg: string }) {
  return (
    <div className="rounded-xl bg-card border border-border/50 p-4 flex items-center gap-3 transition-all hover:shadow-md">
      <div className={`w-11 h-11 rounded-xl ${bg} flex items-center justify-center`}>
        <Icon className={`w-5 h-5 ${color}`} />
      </div>
      <div>
        <p className="text-2xl font-bold text-foreground tabular-nums">{value}</p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────
// Celebration Overlay — confetti-like particles
// ─────────────────────────────────────────────────

function CelebrationOverlay() {
  const particles = useMemo(() =>
    Array.from({ length: 40 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 1.5,
      duration: 2 + Math.random() * 2,
      size: 6 + Math.random() * 10,
      color: [
        "hsl(var(--primary))",
        "hsl(var(--accent))",
        "hsl(45, 100%, 60%)",
        "hsl(140, 70%, 55%)",
        "hsl(280, 70%, 60%)",
        "hsl(10, 90%, 60%)",
      ][Math.floor(Math.random() * 6)],
      rotation: Math.random() * 360,
      shape: Math.random() > 0.5 ? "circle" : "rect",
    })),
    []
  );

  return (
    <div className="fixed inset-0 z-50 pointer-events-none overflow-hidden">
      {/* Flash */}
      <div
        className="absolute inset-0 bg-primary/10"
        style={{
          animation: "muralFlash 0.8s ease-out forwards",
        }}
      />

      {/* Radial burst */}
      <div
        className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full"
        style={{
          background: "radial-gradient(circle, hsla(var(--primary), 0.15), transparent 70%)",
          animation: "muralBurst 1.2s ease-out forwards",
        }}
      />

      {/* Confetti particles */}
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute"
          style={{
            left: `${p.left}%`,
            top: "-20px",
            width: p.shape === "circle" ? p.size : p.size * 0.6,
            height: p.size,
            backgroundColor: p.color,
            borderRadius: p.shape === "circle" ? "50%" : "2px",
            transform: `rotate(${p.rotation}deg)`,
            animation: `muralConfetti ${p.duration}s ${p.delay}s ease-out forwards`,
            opacity: 0,
          }}
        />
      ))}

      {/* Emoji burst */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-6xl"
        style={{
          animation: "muralEmoji 1.5s ease-out forwards",
        }}
      >
        🎉
      </div>

      <style>{`
        @keyframes muralFlash {
          0% { opacity: 1; }
          100% { opacity: 0; }
        }
        @keyframes muralBurst {
          0% { transform: translate(-50%, -50%) scale(0); opacity: 1; }
          100% { transform: translate(-50%, -50%) scale(3); opacity: 0; }
        }
        @keyframes muralConfetti {
          0% { opacity: 1; transform: rotate(${0}deg) translateY(0); }
          100% { opacity: 0; transform: rotate(${720}deg) translateY(100vh); }
        }
        @keyframes muralEmoji {
          0% { opacity: 0; transform: translate(-50%, -50%) scale(0); }
          20% { opacity: 1; transform: translate(-50%, -50%) scale(1.5); }
          60% { opacity: 1; transform: translate(-50%, -50%) scale(1.2); }
          100% { opacity: 0; transform: translate(-50%, -50%) scale(0.5) translateY(-80px); }
        }
      `}</style>
    </div>
  );
}

// ─────────────────────────────────────────────────
// Highlight Card
// ─────────────────────────────────────────────────

function HighlightCard({ feedback, isNew, enableEffects }: { feedback: FeedbackEntry; isNew: boolean; enableEffects: boolean }) {
  const typeInfo = FEEDBACK_TYPES.find((t) => t.value === feedback.type);

  return (
    <div
      className="relative rounded-2xl overflow-hidden transition-all duration-700 flex-1"
      style={{
        boxShadow: isNew && enableEffects
          ? "0 0 60px 10px hsla(var(--primary), 0.35), 0 0 120px 30px hsla(var(--primary), 0.15)"
          : "0 4px 24px rgba(0,0,0,0.08)",
        transform: isNew && enableEffects ? "scale(1.015)" : "scale(1)",
      }}
    >
      {/* Animated border ring */}
      {isNew && enableEffects && (
        <>
          <div className="absolute inset-0 rounded-2xl pointer-events-none z-10"
            style={{
              border: "3px solid transparent",
              background: "linear-gradient(var(--background), var(--background)) padding-box, linear-gradient(135deg, hsl(var(--primary)), hsl(var(--accent)), hsl(45, 100%, 60%), hsl(var(--primary))) border-box",
              animation: "muralBorderSpin 3s linear infinite",
            }}
          />
          <style>{`
            @keyframes muralBorderSpin {
              0% { filter: hue-rotate(0deg); }
              100% { filter: hue-rotate(360deg); }
            }
          `}</style>
        </>
      )}

      <div className="bg-gradient-to-br from-primary via-primary/90 to-primary/70 p-8 lg:p-10 text-primary-foreground relative">
        {/* Animated background particles */}
        {isNew && enableEffects && (
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="absolute w-2 h-2 rounded-full bg-primary-foreground/20"
                style={{
                  left: `${15 + i * 15}%`,
                  top: `${20 + (i % 3) * 25}%`,
                  animation: `muralFloat ${2 + i * 0.4}s ease-in-out infinite alternate`,
                  animationDelay: `${i * 0.3}s`,
                }}
              />
            ))}
            <style>{`
              @keyframes muralFloat {
                0% { transform: translateY(0) scale(1); opacity: 0.3; }
                100% { transform: translateY(-20px) scale(1.5); opacity: 0.7; }
              }
            `}</style>
          </div>
        )}

        {/* NEW badge */}
        {isNew && (
          <div className="absolute top-5 right-5 z-20 flex items-center gap-2 bg-card/20 backdrop-blur-md rounded-full px-4 py-2 text-sm font-bold shadow-lg"
            style={{ animation: "muralBadgePop 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards" }}>
            <PartyPopper className="w-4 h-4" />
            NOVO RECONHECIMENTO!
            <style>{`
              @keyframes muralBadgePop {
                0% { transform: scale(0) rotate(-10deg); opacity: 0; }
                100% { transform: scale(1) rotate(0); opacity: 1; }
              }
            `}</style>
          </div>
        )}

        <div className="flex items-start gap-8 relative z-10"
          style={isNew && enableEffects ? { animation: "muralSlideIn 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards" } : {}}>

          {/* Recipient */}
          <div className="flex flex-col items-center shrink-0">
            <div className="relative">
              <img src={feedback.toAvatar} alt="" className="w-24 h-24 lg:w-28 lg:h-28 rounded-full border-4 border-primary-foreground/30 shadow-xl" />
              {isNew && enableEffects && (
                <div className="absolute inset-0 rounded-full border-4 border-primary-foreground/50 animate-ping" />
              )}
            </div>
            <p className="text-xl font-bold mt-3 text-center">{feedback.toName}</p>
            <p className="text-sm opacity-70">{feedback.toDepartment}</p>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-4 flex-wrap">
              {typeInfo && (
                <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-card/20 backdrop-blur-sm text-sm font-bold shadow-sm">
                  {typeInfo.icon} {typeInfo.label}
                </span>
              )}
              {feedback.linkedValueTitle && (
                <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-card/15 backdrop-blur-sm text-sm font-medium">
                  <Heart className="w-4 h-4" /> {feedback.linkedValueTitle}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-card/25 backdrop-blur-sm text-lg font-black shadow-sm"
                style={isNew ? { animation: "muralCoinPop 0.8s 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) both" } : {}}>
                <Coins className="w-5 h-5" /> +{feedback.coins}
              </span>
            </div>

            <h2 className="text-3xl lg:text-4xl font-black mb-3 leading-tight">{feedback.title}</h2>
            <p className="text-lg leading-relaxed opacity-90 line-clamp-4">{feedback.message}</p>

            <div className="mt-5 pt-4 border-t border-primary-foreground/15 flex items-center gap-3">
              <img src={feedback.fromAvatar} alt="" className="w-8 h-8 rounded-full border-2 border-primary-foreground/20" />
              <span className="text-sm opacity-80">Enviado por <strong className="font-bold">{feedback.fromName}</strong></span>
              <span className="text-xs opacity-50 ml-auto">
                {new Date(feedback.createdAt).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}
              </span>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes muralSlideIn {
          0% { opacity: 0; transform: translateY(30px) scale(0.95); filter: blur(8px); }
          100% { opacity: 1; transform: translateY(0) scale(1); filter: blur(0); }
        }
        @keyframes muralCoinPop {
          0% { transform: scale(0); }
          50% { transform: scale(1.3); }
          100% { transform: scale(1); }
        }
      `}</style>
    </div>
  );
}

// ─────────────────────────────────────────────────
// Feed Item
// ─────────────────────────────────────────────────

function FeedItem({ feedback, isNew, index = 0 }: { feedback: FeedbackEntry; isNew: boolean; index?: number }) {
  return (
    <div
      className={`rounded-xl border bg-card p-3 transition-all duration-500 ${
        isNew ? "border-primary/50 shadow-lg" : "border-border/50"
      }`}
      style={{
        animation: isNew
          ? "muralFeedSlideDown 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards"
          : `muralFeedFadeIn 0.4s ${index * 0.05}s ease-out both`,
      }}
    >
      <div className="flex items-center gap-2.5 mb-1.5">
        <img src={feedback.toAvatar} alt="" className={`w-8 h-8 rounded-full ${isNew ? "ring-2 ring-primary/50" : ""}`} />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-foreground truncate">{feedback.toName}</p>
          <p className="text-[10px] text-muted-foreground">{feedback.toDepartment}</p>
        </div>
        <span className={`flex items-center gap-0.5 text-xs font-bold rounded-full px-2 py-0.5 ${
          isNew ? "bg-primary/10 text-primary" : "bg-accent/10 text-foreground"
        }`}>
          <Coins className="w-3 h-3 text-accent" />+{feedback.coins}
        </span>
      </div>
      <p className="text-xs text-foreground/80 line-clamp-2 mb-1">{feedback.message}</p>
      <div className="flex items-center justify-between text-[10px] text-muted-foreground">
        <span>por {feedback.fromName}</span>
        <span>{new Date(feedback.createdAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</span>
      </div>
      <style>{`
        @keyframes muralFeedSlideDown {
          0% { opacity: 0; transform: translateY(-30px) scale(0.95); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes muralFeedFadeIn {
          0% { opacity: 0; transform: translateY(-10px); }
          100% { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
