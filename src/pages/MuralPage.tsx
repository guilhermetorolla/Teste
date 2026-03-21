import { useState, useMemo, useEffect, useCallback } from "react";
import { useFeedbackStore } from "@/hooks/useFeedbackStore";
import { useMuralStore } from "@/hooks/useMuralStore";
import { MuralConfigDialog } from "@/components/mural/MuralConfigDialog";
import { FEEDBACK_TYPES, type FeedbackEntry } from "@/data/feedbackTypes";
import {
  Coins, Heart, Settings, Maximize, Minimize, Trophy,
  Zap, Clock, MessageSquare, Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function MuralPage() {
  const { feedbacks } = useFeedbackStore();
  const { config, updateConfig, filteredFeedbacks, newFeedback, automationEvents } = useMuralStore(feedbacks);

  const [configOpen, setConfigOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [clock, setClock] = useState(new Date());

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

  // Today stats
  const todayStr = new Date().toISOString().slice(0, 10);
  const todayFeedbacks = filteredFeedbacks.filter((f) => f.createdAt.slice(0, 10) === todayStr);
  const todayCoins = todayFeedbacks.reduce((s, f) => s + f.coins, 0);

  // Quick ranking
  const quickRanking = useMemo(() => {
    const map: Record<string, { name: string; avatar: string; coins: number }> = {};
    filteredFeedbacks.forEach((f) => {
      if (!map[f.toId]) map[f.toId] = { name: f.toName, avatar: f.toAvatar, coins: 0 };
      map[f.toId].coins += f.coins;
    });
    return Object.values(map).sort((a, b) => b.coins - a.coins).slice(0, 5);
  }, [filteredFeedbacks]);

  const isEmpty = filteredFeedbacks.length === 0;

  // Carousel feedback
  const carouselFb = filteredFeedbacks[carouselIndex] ?? filteredFeedbacks[0];

  // New highlight feedback
  const highlightFb = newFeedback ?? carouselFb;

  return (
    <div className={`min-h-screen bg-gradient-to-br from-background via-background to-muted/30 ${isFullscreen ? "" : ""}`}>
      {/* Top bar */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-border/50 bg-card/50 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-foreground tracking-tight">Mural de Reconhecimento</h1>
            <p className="text-xs text-muted-foreground">
              {config.departmentFilter === "all" ? "Todos os setores" : config.departmentFilter}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {config.enableAutomation && (
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400 text-xs font-medium">
              <Zap className="w-3 h-3" /> Automação ativa
            </div>
          )}
          {config.showClock && (
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground font-mono">
              <Clock className="w-3.5 h-3.5" />
              {clock.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
            </div>
          )}
          <Button variant="ghost" size="sm" onClick={() => setConfigOpen(true)} className="h-8 w-8 p-0">
            <Settings className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={toggleFullscreen} className="h-8 w-8 p-0">
            {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      {isEmpty ? (
        /* Empty state */
        <div className="flex flex-col items-center justify-center min-h-[80vh] text-center px-8">
          <div className="w-24 h-24 rounded-3xl bg-primary/10 flex items-center justify-center mb-6 animate-[pulse_3s_ease-in-out_infinite]">
            <Sparkles className="w-12 h-12 text-primary" />
          </div>
          <h2 className="text-3xl font-bold text-foreground mb-3">Aguardando reconhecimentos</h2>
          <p className="text-lg text-muted-foreground max-w-lg mb-4">
            {config.institutionalMessage}
          </p>
          <p className="text-sm text-muted-foreground">
            Envie o primeiro feedback para ver o mural ganhar vida.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-0 min-h-[calc(100vh-57px)]">
          {/* Main area */}
          <div className="flex flex-col p-6 gap-6">
            {/* Stats bar */}
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-card border border-border p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <MessageSquare className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{todayFeedbacks.length}</p>
                  <p className="text-xs text-muted-foreground">Feedbacks hoje</p>
                </div>
              </div>
              <div className="rounded-xl bg-card border border-border p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                  <Coins className="w-5 h-5 text-accent" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{todayCoins}</p>
                  <p className="text-xs text-muted-foreground">Coins hoje</p>
                </div>
              </div>
              <div className="rounded-xl bg-card border border-border p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Trophy className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{filteredFeedbacks.length}</p>
                  <p className="text-xs text-muted-foreground">Total geral</p>
                </div>
              </div>
            </div>

            {/* Highlight card */}
            {highlightFb && (
              <HighlightCard
                feedback={highlightFb}
                isNew={!!newFeedback}
                enableEffects={config.enableEffects}
              />
            )}

            {/* Institutional message */}
            {config.institutionalMessage && (
              <div className="rounded-xl bg-muted/40 border border-border/50 px-6 py-3 text-center">
                <p className="text-sm text-muted-foreground italic">{config.institutionalMessage}</p>
              </div>
            )}
          </div>

          {/* Sidebar — feed + ranking */}
          <div className="border-l border-border/50 bg-card/30 flex flex-col">
            {/* Quick ranking */}
            <div className="p-4 border-b border-border/50">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5">
                <Trophy className="w-3.5 h-3.5" /> Ranking
              </h3>
              <div className="space-y-2">
                {quickRanking.map((u, i) => (
                  <div key={u.name} className="flex items-center gap-2.5">
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      i === 0 ? "bg-amber-100 text-amber-700" :
                      i === 1 ? "bg-slate-100 text-slate-600" :
                      i === 2 ? "bg-orange-100 text-orange-700" :
                      "bg-muted text-muted-foreground"
                    }`}>{i + 1}</span>
                    <img src={u.avatar} alt="" className="w-7 h-7 rounded-full" />
                    <span className="text-sm text-foreground flex-1 truncate">{u.name}</span>
                    <span className="text-xs font-bold text-foreground flex items-center gap-0.5">
                      <Coins className="w-3 h-3 text-accent" />{u.coins}
                    </span>
                  </div>
                ))}
                {quickRanking.length === 0 && (
                  <p className="text-xs text-muted-foreground">Sem dados ainda</p>
                )}
              </div>
            </div>

            {/* Feed */}
            <div className="flex-1 overflow-y-auto p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                Últimos reconhecimentos
              </h3>
              <div className="space-y-3">
                {filteredFeedbacks.slice(0, config.historyLimit).map((fb) => (
                  <FeedItem key={fb.id} feedback={fb} isNew={fb.id === newFeedback?.id} />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <MuralConfigDialog
        open={configOpen}
        onClose={() => setConfigOpen(false)}
        config={config}
        onSave={updateConfig}
        departments={departments}
      />
    </div>
  );
}

// ─────────────────────────────────────────────────────
// Highlight Card — the big featured recognition
// ─────────────────────────────────────────────────────

function HighlightCard({ feedback, isNew, enableEffects }: { feedback: FeedbackEntry; isNew: boolean; enableEffects: boolean }) {
  const typeInfo = FEEDBACK_TYPES.find((t) => t.value === feedback.type);

  return (
    <div
      className={`relative rounded-2xl overflow-hidden transition-all duration-700 ${
        isNew && enableEffects
          ? "shadow-[0_0_40px_rgba(var(--primary-rgb,59,130,246),0.3)] scale-[1.01]"
          : "shadow-lg"
      }`}
    >
      {/* Pulse ring for new */}
      {isNew && enableEffects && (
        <div className="absolute inset-0 rounded-2xl border-2 border-primary animate-[pulse_2s_ease-in-out_infinite] pointer-events-none z-10" />
      )}

      <div className="bg-gradient-to-br from-primary via-primary/90 to-primary/70 p-8 text-primary-foreground">
        {/* New badge */}
        {isNew && (
          <div className="absolute top-4 right-4 flex items-center gap-1.5 bg-card/20 backdrop-blur-sm rounded-full px-3 py-1 text-xs font-bold animate-[pulse_1.5s_ease-in-out_infinite]">
            <Sparkles className="w-3 h-3" /> NOVO
          </div>
        )}

        <div className="flex items-start gap-6">
          {/* Recipient */}
          <div className="flex flex-col items-center shrink-0">
            <img src={feedback.toAvatar} alt="" className="w-20 h-20 rounded-full border-4 border-primary-foreground/30 shadow-lg" />
            <p className="text-lg font-bold mt-2 text-center">{feedback.toName}</p>
            <p className="text-xs opacity-70">{feedback.toDepartment}</p>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-3 flex-wrap">
              {typeInfo && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-card/20 text-sm font-semibold">
                  {typeInfo.icon} {typeInfo.label}
                </span>
              )}
              {feedback.linkedValueTitle && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-card/15 text-sm font-medium">
                  <Heart className="w-3.5 h-3.5" /> {feedback.linkedValueTitle}
                </span>
              )}
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-card/20 text-sm font-bold">
                <Coins className="w-4 h-4" /> +{feedback.coins}
              </span>
            </div>

            <h2 className="text-2xl font-bold mb-2 leading-tight">{feedback.title}</h2>
            <p className="text-base leading-relaxed opacity-90 line-clamp-4">{feedback.message}</p>

            <div className="mt-4 pt-3 border-t border-primary-foreground/15 flex items-center gap-3">
              <img src={feedback.fromAvatar} alt="" className="w-7 h-7 rounded-full border border-primary-foreground/20" />
              <span className="text-sm opacity-80">Enviado por <strong>{feedback.fromName}</strong></span>
              <span className="text-xs opacity-50 ml-auto">
                {new Date(feedback.createdAt).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────
// Feed Item — compact card in the sidebar
// ─────────────────────────────────────────────────────

function FeedItem({ feedback, isNew }: { feedback: FeedbackEntry; isNew: boolean }) {
  const typeInfo = FEEDBACK_TYPES.find((t) => t.value === feedback.type);

  return (
    <div className={`rounded-xl border bg-card p-3 transition-all duration-500 ${
      isNew ? "border-primary/40 shadow-md animate-fade-in" : "border-border"
    }`}>
      <div className="flex items-center gap-2.5 mb-1.5">
        <img src={feedback.toAvatar} alt="" className="w-8 h-8 rounded-full" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-foreground truncate">{feedback.toName}</p>
          <p className="text-[10px] text-muted-foreground">{feedback.toDepartment}</p>
        </div>
        <span className="flex items-center gap-0.5 text-xs font-bold text-foreground bg-accent/10 rounded-full px-2 py-0.5">
          <Coins className="w-3 h-3 text-accent" />+{feedback.coins}
        </span>
      </div>
      <p className="text-xs text-foreground/80 line-clamp-2 mb-1">{feedback.message}</p>
      <div className="flex items-center justify-between text-[10px] text-muted-foreground">
        <span>por {feedback.fromName}</span>
        <span>{new Date(feedback.createdAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</span>
      </div>
    </div>
  );
}
