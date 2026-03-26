import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { useFeedbackStore } from "@/hooks/useFeedbackStore";
import { useMuralStore } from "@/hooks/useMuralStore";
import { MuralConfigDialog } from "@/components/mural/MuralConfigDialog";
import { AppLayout } from "@/components/layout/AppLayout";
import { FEEDBACK_TYPES, type FeedbackEntry } from "@/data/feedbackTypes";
import { playRecognitionChime, playApplause } from "@/lib/notificationSound";
import { useAudioStore } from "@/hooks/useAudioStore";
import {
  Coins, Heart, Settings, Maximize, Minimize, Trophy,
  Zap, Clock, MessageSquare, Sparkles, Volume2, VolumeX,
  PartyPopper, Star, TrendingUp, Award, Crown, ArrowRight,
  ArrowLeft, MonitorPlay,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import mascotImg from "@/assets/mascot.png";


export default function MuralPage() {
  const navigate = useNavigate();
  const { feedbacks } = useFeedbackStore();
  const { config, updateConfig, filteredFeedbacks, newFeedback, automationEvents } = useMuralStore(feedbacks);
  const { config: audioConfig, playRandomRecognition } = useAudioStore();

  const [configOpen, setConfigOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [clock, setClock] = useState(new Date());
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showCelebration, setShowCelebration] = useState(false);
  const prevNewFbRef = useRef<string | null>(null);

  useEffect(() => {
    const t = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (filteredFeedbacks.length <= 1) return;
    const t = setInterval(() => {
      setCarouselIndex((i) => (i + 1) % Math.min(filteredFeedbacks.length, 5));
    }, config.carouselInterval * 1000);
    return () => clearInterval(t);
  }, [filteredFeedbacks.length, config.carouselInterval]);

  useEffect(() => {
    if (newFeedback && newFeedback.id !== prevNewFbRef.current) {
      prevNewFbRef.current = newFeedback.id;
      if (soundEnabled && config.enableEffects) {
        playRecognitionChime();
        setTimeout(() => playApplause(), 600);
        // Play recognition audio from the audio system
        if (audioConfig.enabled && audioConfig.playOnMural) {
          setTimeout(() => playRandomRecognition(), 1200);
        }
      }
      setShowCelebration(true);
      setTimeout(() => setShowCelebration(false), config.highlightDuration * 1000);
    }
  }, [newFeedback?.id]);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  }, []);

  const castToTV = useCallback(() => {
    const muralUrl = `${window.location.origin}/mural`;
    const newWindow = window.open(muralUrl, '_blank', 'noopener,noreferrer');
    if (!newWindow) {
      navigator.clipboard.writeText(muralUrl).then(() => {
        alert(`Link copiado!\n\nAbra este link na TV:\n${muralUrl}`);
      });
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
    const map: Record<string, { name: string; avatar: string; coins: number; dept: string }> = {};
    filteredFeedbacks.forEach((f) => {
      if (!map[f.toId]) map[f.toId] = { name: f.toName, avatar: f.toAvatar, coins: 0, dept: f.toDepartment };
      map[f.toId].coins += f.coins;
    });
    return Object.values(map).sort((a, b) => b.coins - a.coins).slice(0, 5);
  }, [filteredFeedbacks]);

  const isEmpty = filteredFeedbacks.length === 0;
  const carouselFb = filteredFeedbacks[carouselIndex] ?? filteredFeedbacks[0];
  const highlightFb = newFeedback ?? carouselFb;
  const isNewHighlight = !!newFeedback;

  return (
    <AppLayout hideTopbar hideSidebar>
    <div className="min-h-screen relative overflow-hidden mural-root">
      {/* Animated mesh background */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute inset-0 bg-gradient-to-br from-[hsl(222,40%,8%)] via-[hsl(222,35%,12%)] to-[hsl(230,30%,6%)]" />
        <div className="absolute inset-0 opacity-30" style={{
          backgroundImage: `radial-gradient(ellipse at 20% 50%, hsla(var(--primary), 0.15) 0%, transparent 50%),
                            radial-gradient(ellipse at 80% 20%, hsla(var(--accent), 0.1) 0%, transparent 50%),
                            radial-gradient(ellipse at 50% 80%, hsla(280, 70%, 50%, 0.08) 0%, transparent 50%)`,
        }} />
        {/* Animated grid */}
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: `linear-gradient(hsla(var(--primary), 0.5) 1px, transparent 1px), linear-gradient(90deg, hsla(var(--primary), 0.5) 1px, transparent 1px)`,
          backgroundSize: '60px 60px',
          animation: 'muralGridDrift 20s linear infinite',
        }} />
        {/* Floating orbs */}
        {[...Array(5)].map((_, i) => (
          <div key={i} className="absolute rounded-full blur-3xl" style={{
            width: `${10 + i * 5}vw`,
            height: `${10 + i * 5}vw`,
            left: `${10 + i * 20}%`,
            top: `${15 + (i % 3) * 25}%`,
            background: i % 2 === 0 ? 'hsla(var(--primary), 0.06)' : 'hsla(var(--accent), 0.05)',
            animation: `muralOrb ${8 + i * 3}s ease-in-out infinite alternate`,
            animationDelay: `${i * 1.5}s`,
          }} />
        ))}
      </div>

      {showCelebration && config.enableEffects && <CelebrationOverlay />}

      {/* Top bar */}
      <div className="relative z-20 flex items-center justify-between px-6 py-3 border-b border-white/5 bg-black/20 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard')} className="h-9 w-9 p-0 text-white/70 hover:text-white hover:bg-white/10 rounded-xl">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/20">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white tracking-tight">Mural de Reconhecimento</h1>
            <p className="text-xs text-white/50">
              {config.departmentFilter === "all" ? "Todos os setores" : config.departmentFilter}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {config.enableAutomation && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/20 text-emerald-400 text-xs font-semibold" style={{ animation: 'muralPulseGlow 3s ease-in-out infinite' }}>
              <Zap className="w-3.5 h-3.5" /> Automação ativa
            </div>
          )}
          {config.showClock && (
            <div className="flex items-center gap-1.5 text-sm text-white/60 font-mono tabular-nums bg-white/5 rounded-lg px-3 py-1.5">
              <Clock className="w-3.5 h-3.5" />
              {clock.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
            </div>
          )}
          <Button variant="ghost" size="sm" onClick={() => setSoundEnabled((v) => !v)} className="h-8 w-8 p-0 text-white/60 hover:text-white hover:bg-white/10">
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setConfigOpen(true)} className="h-8 w-8 p-0 text-white/60 hover:text-white hover:bg-white/10">
            <Settings className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={castToTV} className="h-8 w-8 p-0 text-white/60 hover:text-white hover:bg-white/10" title="Espelhar na TV">
            <MonitorPlay className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={toggleFullscreen} className="h-8 w-8 p-0 text-white/60 hover:text-white hover:bg-white/10">
            {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      {isEmpty ? (
        <div className="flex flex-col items-center justify-center min-h-[80vh] text-center px-8 relative z-10">
          <div className="relative mb-8">
            <div className="w-32 h-32 rounded-3xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center border border-white/10 backdrop-blur-sm">
              <Sparkles className="w-16 h-16 text-primary" />
            </div>
            <div className="absolute inset-0 rounded-3xl bg-primary/10 blur-xl" style={{ animation: 'muralPulseGlow 3s ease-in-out infinite' }} />
          </div>
          <h2 className="text-4xl font-bold text-white mb-3">Aguardando reconhecimentos</h2>
          <p className="text-xl text-white/50 max-w-lg mb-4">{config.institutionalMessage}</p>
          <p className="text-sm text-white/30">Envie o primeiro feedback para ver o mural ganhar vida.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-0 min-h-[calc(100vh-57px)] relative z-10">
          {/* Main area */}
          <div className="flex flex-col p-6 gap-5">
            {/* Stats row */}
            <div className="grid grid-cols-3 gap-3">
              <StatCard icon={MessageSquare} value={todayFeedbacks.length} label="Feedbacks hoje" gradient="from-primary/20 to-primary/5" iconColor="text-primary" />
              <StatCard icon={Coins} value={todayCoins} label="Coins hoje" gradient="from-accent/20 to-accent/5" iconColor="text-accent" />
              <StatCard icon={TrendingUp} value={filteredFeedbacks.length} label="Total geral" gradient="from-emerald-500/20 to-emerald-500/5" iconColor="text-emerald-400" />
            </div>

            {/* Highlight Card */}
            {highlightFb && (
              <HighlightCard feedback={highlightFb} isNew={isNewHighlight} enableEffects={config.enableEffects} />
            )}

            {/* Recent grid - fill remaining space */}
            {filteredFeedbacks.length > 1 && (
              <div className="grid grid-cols-3 grid-rows-2 gap-3 flex-1">
                {filteredFeedbacks.slice(1, 7).map((fb, i) => (
                  <RecentCard key={fb.id} feedback={fb} index={i} />
                ))}
              </div>
            )}

            {/* Institutional message */}
            {config.institutionalMessage && (
              <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] px-6 py-3 text-center backdrop-blur-sm">
                <p className="text-sm text-white/40 italic">{config.institutionalMessage}</p>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="border-l border-white/5 bg-black/20 backdrop-blur-xl flex flex-col">
            {/* Ranking */}
            <div className="p-5 border-b border-white/5">
              <h3 className="text-xs font-bold uppercase tracking-widest text-white/40 mb-4 flex items-center gap-2">
                <Crown className="w-3.5 h-3.5 text-amber-400" /> Top Reconhecidos
              </h3>
              <div className="space-y-2">
                {quickRanking.map((u, i) => (
                  <div key={u.name} className="flex items-center gap-3 group rounded-xl p-2.5 transition-all hover:bg-white/5" style={{
                    animation: `muralFeedFadeIn 0.4s ${i * 0.08}s ease-out both`,
                  }}>
                    <div className="relative">
                      {i < 3 && (
                        <div className={`absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black z-10 shadow-lg ${
                          i === 0 ? "bg-gradient-to-br from-amber-400 to-amber-600 text-black" :
                          i === 1 ? "bg-gradient-to-br from-slate-300 to-slate-500 text-black" :
                          "bg-gradient-to-br from-orange-400 to-orange-600 text-black"
                        }`}>{i + 1}</div>
                      )}
                      <img src={u.avatar} alt="" className={`w-10 h-10 rounded-full border-2 transition-transform group-hover:scale-110 ${
                        i === 0 ? "border-amber-400/50 shadow-lg shadow-amber-400/20" :
                        i === 1 ? "border-slate-400/40" :
                        i === 2 ? "border-orange-400/40" :
                        "border-white/10"
                      }`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white font-semibold truncate">{u.name}</p>
                      <p className="text-[10px] text-white/30">{u.dept}</p>
                    </div>
                    <div className="flex items-center gap-1 bg-accent/10 rounded-full px-2.5 py-1">
                      <Coins className="w-3 h-3 text-accent" />
                      <span className="text-xs font-bold text-accent">{u.coins}</span>
                    </div>
                  </div>
                ))}
                {quickRanking.length === 0 && <p className="text-xs text-white/30">Sem dados ainda</p>}
              </div>
            </div>

            {/* Live feed */}
            <div className="flex-1 overflow-y-auto p-5">
              <h3 className="text-xs font-bold uppercase tracking-widest text-white/40 mb-4 flex items-center gap-2">
                <Zap className="w-3.5 h-3.5 text-accent" /> Feed ao vivo
              </h3>
              <div className="space-y-2.5">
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

      {/* Global mural styles */}
      <style>{`
        .mural-root { color-scheme: dark; }
        .mural-root, .mural-root * { --tw-text-opacity: 1; }
        @keyframes muralGridDrift {
          0% { transform: translate(0, 0); }
          100% { transform: translate(60px, 60px); }
        }
        @keyframes muralOrb {
          0% { transform: translate(0, 0) scale(1); }
          100% { transform: translate(30px, -40px) scale(1.2); }
        }
        @keyframes muralPulseGlow {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 1; }
        }
        @keyframes muralShimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        @keyframes muralFeedFadeIn {
          0% { opacity: 0; transform: translateY(-8px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes muralFeedSlideDown {
          0% { opacity: 0; transform: translateY(-30px) scale(0.95); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>
    </div>
    </AppLayout>
  );
}

/* ─── Stat Card ─── */
function StatCard({ icon: Icon, value, label, gradient, iconColor }: {
  icon: typeof Coins; value: number; label: string; gradient: string; iconColor: string;
}) {
  return (
    <div className={`rounded-xl bg-gradient-to-br ${gradient} border border-white/[0.06] p-4 flex items-center gap-3 backdrop-blur-sm transition-all hover:border-white/10 hover:scale-[1.02] group`}>
      <div className="w-11 h-11 rounded-xl bg-white/5 flex items-center justify-center group-hover:bg-white/10 transition-colors">
        <Icon className={`w-5 h-5 ${iconColor}`} />
      </div>
      <div>
        <p className="text-2xl font-black text-white tabular-nums">{value}</p>
        <p className="text-[11px] text-white/40 font-medium">{label}</p>
      </div>
    </div>
  );
}

/* ─── Celebration Overlay with Mascot ─── */
function CelebrationOverlay() {
  const particles = useMemo(() =>
    Array.from({ length: 60 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 1.5,
      duration: 2 + Math.random() * 2.5,
      size: 5 + Math.random() * 12,
      color: [
        "hsl(var(--primary))", "hsl(var(--accent))",
        "hsl(45, 100%, 60%)", "hsl(140, 70%, 55%)",
        "hsl(280, 70%, 60%)", "hsl(10, 90%, 60%)",
        "hsl(200, 100%, 70%)", "hsl(320, 80%, 60%)",
      ][Math.floor(Math.random() * 8)],
      rotation: Math.random() * 360,
      shape: ["circle", "rect", "star"][Math.floor(Math.random() * 3)] as string,
    })),
    []
  );

  return (
    <div className="fixed inset-0 z-50 pointer-events-none overflow-hidden">
      <div className="absolute inset-0 bg-primary/15" style={{ animation: "muralFlash 1s ease-out forwards" }} />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[50vw] h-[50vw] max-w-[800px] max-h-[800px] rounded-full"
        style={{
          background: "radial-gradient(circle, hsla(var(--accent), 0.25), hsla(var(--primary), 0.1) 40%, transparent 70%)",
          animation: "muralBurst 1.5s ease-out forwards",
        }}
      />
      {particles.map((p) => (
        <div key={p.id} className="absolute" style={{
          left: `${p.left}%`, top: "-20px",
          width: p.shape === "circle" ? p.size : p.size * 0.6,
          height: p.size,
          backgroundColor: p.color,
          borderRadius: p.shape === "circle" ? "50%" : p.shape === "star" ? "2px" : "1px",
          transform: `rotate(${p.rotation}deg)`,
          animation: `muralConfetti ${p.duration}s ${p.delay}s ease-out forwards`,
          opacity: 0,
          boxShadow: `0 0 6px ${p.color}`,
        }} />
      ))}

      {/* Mascot flying in */}
      <div className="absolute bottom-[2vh] right-[2vw] z-[60]" style={{ animation: "mascotFlyIn 1.8s 0.2s cubic-bezier(0.22, 1, 0.36, 1) both" }}>
        <div className="relative" style={{ animation: "mascotHover 2s 2s ease-in-out infinite" }}>
          {/* Wing flap wrapper */}
          <div style={{ animation: "mascotWingFlap 0.3s ease-in-out 8" }}>
            <img src={mascotImg} alt="Mascote" className="w-72 h-72 object-contain" style={{
              filter: "drop-shadow(0 0 15px hsla(var(--accent), 0.4)) drop-shadow(0 6px 15px rgba(0,0,0,0.3))",
            }} />
          </div>
          {/* Speed lines during flight */}
          <div className="absolute top-1/2 -left-8 pointer-events-none" style={{ animation: "mascotSpeedLines 1.2s 0.2s ease-out both" }}>
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-[2px] rounded-full mb-1" style={{
                width: `${12 + i * 4}px`,
                background: `linear-gradient(90deg, transparent, hsla(var(--accent), ${0.6 - i * 0.12}))`,
                animation: `speedLine 0.8s ${0.3 + i * 0.1}s ease-out both`,
                transform: `translateY(${-4 + i * 4}px)`,
              }} />
            ))}
          </div>
          {/* Sparkle trail */}
          <div className="absolute inset-0 pointer-events-none">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="absolute rounded-full bg-accent" style={{
                width: `${3 + Math.random() * 3}px`,
                height: `${3 + Math.random() * 3}px`,
                left: `${-6 - i * 8}px`,
                top: `${30 + Math.sin(i) * 20}%`,
                boxShadow: '0 0 4px hsl(var(--accent))',
                animation: `sparkleTrail 0.6s ${0.3 + i * 0.12}s ease-out both`,
              }} />
            ))}
          </div>
          {/* Audio waveform - left side, close to mascot */}
          <div className="absolute top-8 -left-4 flex items-center gap-[2px] h-12" style={{ animation: "mascotBubble 0.5s 2s cubic-bezier(0.34, 1.56, 0.64, 1) both" }}>
            {[0.4, 0.7, 0.3, 1, 0.5, 0.85, 0.35, 0.9, 0.45, 0.6, 0.25, 0.75, 0.5, 0.65, 0.3].map((h, i) => (
              <div key={i} className="w-[3px] rounded-full bg-sky-400" style={{
                height: `${h * 100}%`,
                animation: `waveBar 0.8s ${i * 0.06}s ease-in-out infinite alternate`,
                opacity: 0.7 + h * 0.3,
              }} />
            ))}
          </div>
          {/* Landing dust */}
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 pointer-events-none" style={{ animation: "landingDust 0.6s 1.6s ease-out both" }}>
            {[...Array(5)].map((_, i) => (
              <div key={i} className="absolute rounded-full bg-white/20 blur-sm" style={{
                width: `${8 + i * 4}px`,
                height: `${4 + i * 2}px`,
                left: `${-20 + i * 10}px`,
                animation: `dustPuff ${0.4 + i * 0.1}s 1.6s ease-out both`,
              }} />
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes muralFlash { 0% { opacity: 1; } 100% { opacity: 0; } }
        @keyframes muralBurst { 0% { transform: translate(-50%, -50%) scale(0); opacity: 1; } 100% { transform: translate(-50%, -50%) scale(3); opacity: 0; } }
        @keyframes muralConfetti { 0% { opacity: 1; transform: rotate(0deg) translateY(0); } 100% { opacity: 0; transform: rotate(720deg) translateY(100vh); } }
        @keyframes mascotFlyIn {
          0% { opacity: 0; transform: translate(300px, -200px) scale(0.3) rotate(-15deg); }
          25% { opacity: 1; transform: translate(150px, -120px) scale(0.6) rotate(8deg); }
          50% { transform: translate(40px, -40px) scale(0.85) rotate(-5deg); }
          70% { transform: translate(-10px, 10px) scale(1.05) rotate(3deg); }
          85% { transform: translate(5px, -5px) scale(0.98) rotate(-1deg); }
          100% { opacity: 1; transform: translate(0, 0) scale(1) rotate(0deg); }
        }
        @keyframes mascotWingFlap {
          0%, 100% { transform: scaleX(1) rotate(0deg); }
          25% { transform: scaleX(0.95) rotate(-2deg); }
          50% { transform: scaleX(1.03) rotate(1deg); }
          75% { transform: scaleX(0.97) rotate(-1deg); }
        }
        @keyframes mascotHover {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          33% { transform: translateY(-6px) rotate(1deg); }
          66% { transform: translateY(-3px) rotate(-0.5deg); }
        }
        @keyframes mascotBubble {
          0% { opacity: 0; transform: scale(0) translateY(10px); }
          60% { transform: scale(1.1) translateY(-2px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes mascotSpeedLines {
          0% { opacity: 1; }
          100% { opacity: 0; }
        }
        @keyframes speedLine {
          0% { opacity: 0; transform: translateX(30px) scaleX(0); }
          30% { opacity: 1; transform: translateX(0) scaleX(1); }
          100% { opacity: 0; transform: translateX(-20px) scaleX(0.5); }
        }
        @keyframes sparkleTrail {
          0% { opacity: 1; transform: scale(1); }
          100% { opacity: 0; transform: scale(0) translateX(-20px); }
        }
        @keyframes landingDust {
          0% { opacity: 0; }
          30% { opacity: 1; }
          100% { opacity: 0; }
        }
        @keyframes dustPuff {
          0% { opacity: 0; transform: scale(0) translateY(0); }
          40% { opacity: 0.6; transform: scale(1.2) translateY(-4px); }
          100% { opacity: 0; transform: scale(1.8) translateY(-10px); }
        }
        @keyframes waveBar {
          0% { transform: scaleY(1); }
          100% { transform: scaleY(0.3); }
        }
      `}</style>
    </div>
  );
}

/* ─── Highlight Card ─── */
function HighlightCard({ feedback, isNew, enableEffects }: { feedback: FeedbackEntry; isNew: boolean; enableEffects: boolean }) {
  const typeInfo = FEEDBACK_TYPES.find((t) => t.value === feedback.type);

  return (
    <div className="relative rounded-2xl overflow-hidden transition-all duration-700" style={{
      boxShadow: isNew && enableEffects
        ? "0 0 40px 8px hsla(var(--primary), 0.2), 0 0 80px 20px hsla(var(--accent), 0.08)"
        : "0 8px 40px rgba(0,0,0,0.3)",
    }}>
      {/* Animated shimmer border */}
      {isNew && enableEffects && (
        <div className="absolute inset-0 rounded-2xl pointer-events-none z-10" style={{
          padding: "2px",
          background: "linear-gradient(90deg, transparent, hsl(var(--accent)), hsl(var(--primary)), hsl(45,100%,60%), transparent)",
          backgroundSize: "200% 100%",
          animation: "muralShimmer 2s linear infinite",
          WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
        }} />
      )}

      <div className="relative bg-gradient-to-br from-[hsl(222,50%,18%)] via-[hsl(222,40%,14%)] to-[hsl(230,35%,10%)] p-8 lg:p-10 border border-white/[0.06]">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-[0.04]" style={{
          backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 0)`,
          backgroundSize: '24px 24px',
        }} />

        {/* Glow behind avatar */}
        {isNew && enableEffects && (
          <div className="absolute top-8 left-8 w-32 h-32 rounded-full blur-3xl bg-primary/20" style={{ animation: 'muralPulseGlow 2s ease-in-out infinite' }} />
        )}

        {/* Floating particles */}
        {isNew && enableEffects && (
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="absolute rounded-full" style={{
                width: `${3 + Math.random() * 5}px`,
                height: `${3 + Math.random() * 5}px`,
                background: i % 2 === 0 ? 'hsla(var(--accent), 0.4)' : 'hsla(var(--primary), 0.3)',
                left: `${10 + i * 9}%`,
                top: `${15 + (i % 4) * 20}%`,
                animation: `muralFloat ${2 + i * 0.3}s ease-in-out infinite alternate`,
                animationDelay: `${i * 0.2}s`,
                boxShadow: `0 0 8px ${i % 2 === 0 ? 'hsla(var(--accent), 0.3)' : 'hsla(var(--primary), 0.2)'}`,
              }} />
            ))}
          </div>
        )}

        {/* NEW badge */}
        {isNew && (
          <div className="absolute top-5 right-5 z-20 flex items-center gap-2 bg-gradient-to-r from-accent/20 to-primary/20 border border-accent/30 backdrop-blur-xl rounded-full px-4 py-2 text-sm font-bold text-white shadow-lg shadow-accent/20"
            style={{ animation: "muralBadgePop 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards" }}>
            <PartyPopper className="w-4 h-4 text-accent" />
            NOVO RECONHECIMENTO!
          </div>
        )}

        <div className="flex items-start gap-8 relative z-10"
          style={isNew && enableEffects ? { animation: "muralSlideIn 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards" } : {}}>

          {/* Recipient with fireworks */}
          <div className="flex flex-col items-center shrink-0">
            <div className="relative">
              {/* Fireworks bursting from avatar */}
              {isNew && enableEffects && (
                <div className="absolute inset-0 z-20 pointer-events-none">
                  {[...Array(12)].map((_, i) => {
                    const angle = (i * 30) * (Math.PI / 180);
                    const dist = 55 + Math.random() * 30;
                    const x = Math.cos(angle) * dist;
                    const y = Math.sin(angle) * dist;
                    const colors = ["hsl(45,100%,60%)", "hsl(10,90%,60%)", "hsl(var(--accent))", "hsl(280,70%,60%)", "hsl(140,70%,55%)", "hsl(var(--primary))"];
                    return (
                      <div key={i} className="absolute left-1/2 top-1/2" style={{
                        width: '6px', height: '6px', borderRadius: '50%',
                        backgroundColor: colors[i % colors.length],
                        boxShadow: `0 0 8px 2px ${colors[i % colors.length]}`,
                        animation: `firework${i} 1.2s ${0.1 + i * 0.05}s ease-out both`,
                      }}>
                        <style>{`
                          @keyframes firework${i} {
                            0% { transform: translate(-50%, -50%) scale(0); opacity: 1; }
                            30% { transform: translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) scale(1.5); opacity: 1; }
                            100% { transform: translate(calc(-50% + ${x * 1.5}px), calc(-50% + ${y * 1.5 + 30}px)) scale(0); opacity: 0; }
                          }
                        `}</style>
                      </div>
                    );
                  })}
                  {/* Sparkle ring */}
                  <div className="absolute inset-[-12px] rounded-full" style={{
                    border: '2px solid transparent',
                    backgroundImage: 'linear-gradient(transparent, transparent), linear-gradient(90deg, hsl(45,100%,60%), hsl(var(--accent)), hsl(280,70%,60%), hsl(45,100%,60%))',
                    backgroundOrigin: 'border-box',
                    backgroundClip: 'padding-box, border-box',
                    animation: 'fireworkRing 1.5s ease-out both',
                  }} />
                  <style>{`
                    @keyframes fireworkRing {
                      0% { transform: scale(0.5); opacity: 0; }
                      30% { transform: scale(1.1); opacity: 1; }
                      100% { transform: scale(1.6); opacity: 0; }
                    }
                  `}</style>
                </div>
              )}

              <div className="absolute inset-[-4px] rounded-full bg-gradient-to-br from-accent via-primary to-accent opacity-60 blur-[2px]" />
              <img src={feedback.toAvatar} alt="" className="relative w-24 h-24 lg:w-28 lg:h-28 rounded-full border-[3px] border-white/20 shadow-2xl" />
              {isNew && enableEffects && (
                <>
                  <div className="absolute inset-0 rounded-full border-2 border-accent/40 animate-ping" />
                  <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/30 z-10">
                    <Star className="w-4 h-4 text-black fill-black" />
                  </div>
                </>
              )}
            </div>
            <p className="text-xl font-bold mt-3 text-center text-white">{feedback.toName}</p>
            <p className="text-sm text-white/40">{feedback.toDepartment}</p>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-4 flex-wrap">
              {typeInfo && (
                <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-sm text-sm font-bold text-white border border-white/10">
                  {typeInfo.icon} {typeInfo.label}
                </span>
              )}
              {feedback.linkedValueTitle && (
                <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-primary/15 backdrop-blur-sm text-sm font-medium text-white/80 border border-primary/20">
                  <Heart className="w-4 h-4 text-primary" /> {feedback.linkedValueTitle}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-accent/15 backdrop-blur-sm text-lg font-black text-accent border border-accent/20 shadow-lg shadow-accent/10"
                style={isNew ? { animation: "muralCoinPop 0.8s 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) both" } : {}}>
                <Coins className="w-5 h-5" /> +{feedback.coins}
              </span>
            </div>

            <h2 className="text-3xl lg:text-4xl font-black mb-3 leading-tight text-white">{feedback.title}</h2>
            <p className="text-lg leading-relaxed text-white/70 line-clamp-4">{feedback.message}</p>

            <div className="mt-5 pt-4 border-t border-white/10 flex items-center gap-3">
              <img src={feedback.fromAvatar} alt="" className="w-8 h-8 rounded-full border-2 border-white/10" />
              <span className="text-sm text-white/50">Enviado por <strong className="font-bold text-white/70">{feedback.fromName}</strong></span>
              <span className="text-xs text-white/30 ml-auto">
                {new Date(feedback.createdAt).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}
              </span>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes muralSlideIn { 0% { opacity: 0; transform: translateY(30px) scale(0.95); filter: blur(8px); } 100% { opacity: 1; transform: translateY(0) scale(1); filter: blur(0); } }
        @keyframes muralCoinPop { 0% { transform: scale(0); } 50% { transform: scale(1.3); } 100% { transform: scale(1); } }
        @keyframes muralBadgePop { 0% { transform: scale(0) rotate(-10deg); opacity: 0; } 100% { transform: scale(1) rotate(0); opacity: 1; } }
        @keyframes muralFloat { 0% { transform: translateY(0) scale(1); opacity: 0.3; } 100% { transform: translateY(-25px) scale(1.4); opacity: 0.8; } }
      `}</style>
    </div>
  );
}

/* ─── Recent Card ─── */
function RecentCard({ feedback, index }: { feedback: FeedbackEntry; index: number }) {
  const typeInfo = FEEDBACK_TYPES.find((t) => t.value === feedback.type);
  return (
    <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-4 backdrop-blur-sm transition-all hover:bg-white/[0.06] hover:border-white/10 hover:scale-[1.02] group"
      style={{ animation: `muralFeedFadeIn 0.5s ${0.1 + index * 0.1}s ease-out both` }}>
      <div className="flex items-center gap-3 mb-3">
        <img src={feedback.toAvatar} alt="" className="w-10 h-10 rounded-full border border-white/10 group-hover:border-white/20 transition-colors" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-white truncate">{feedback.toName}</p>
          <p className="text-[10px] text-white/30">{feedback.toDepartment}</p>
        </div>
        <span className="flex items-center gap-1 text-xs font-bold text-accent bg-accent/10 rounded-full px-2 py-0.5">
          <Coins className="w-3 h-3" />+{feedback.coins}
        </span>
      </div>
      {typeInfo && (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/5 text-[11px] text-white/50 mb-2 border border-white/5">
          {typeInfo.icon} {typeInfo.label}
        </span>
      )}
      <p className="text-xs text-white/50 line-clamp-2 leading-relaxed">{feedback.message}</p>
      <div className="mt-3 pt-2 border-t border-white/5 flex items-center gap-2 text-[10px] text-white/25">
        <img src={feedback.fromAvatar} alt="" className="w-4 h-4 rounded-full" />
        <span>por {feedback.fromName}</span>
        <ArrowRight className="w-2.5 h-2.5 mx-0.5" />
        <span>{feedback.toName}</span>
      </div>
    </div>
  );
}

/* ─── Feed Item ─── */
function FeedItem({ feedback, isNew, index = 0 }: { feedback: FeedbackEntry; isNew: boolean; index?: number }) {
  return (
    <div className={`rounded-xl p-3 transition-all duration-500 ${
      isNew ? "bg-primary/10 border border-primary/30 shadow-lg shadow-primary/10" : "bg-white/[0.03] border border-white/[0.05] hover:bg-white/[0.06]"
    }`}
      style={{
        animation: isNew
          ? "muralFeedSlideDown 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards"
          : `muralFeedFadeIn 0.4s ${index * 0.05}s ease-out both`,
      }}
    >
      <div className="flex items-center gap-2.5 mb-1.5">
        <img src={feedback.toAvatar} alt="" className={`w-8 h-8 rounded-full ${isNew ? "ring-2 ring-primary/50 shadow-lg shadow-primary/20" : "border border-white/10"}`} />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-white truncate">{feedback.toName}</p>
          <p className="text-[10px] text-white/30">{feedback.toDepartment}</p>
        </div>
        <span className={`flex items-center gap-0.5 text-xs font-bold rounded-full px-2 py-0.5 ${
          isNew ? "bg-accent/20 text-accent" : "bg-white/5 text-white/60"
        }`}>
          <Coins className="w-3 h-3 text-accent" />+{feedback.coins}
        </span>
      </div>
      <p className="text-xs text-white/50 line-clamp-2 mb-1">{feedback.message}</p>
      <div className="flex items-center justify-between text-[10px] text-white/25">
        <span>por {feedback.fromName}</span>
        <span>{new Date(feedback.createdAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</span>
      </div>
    </div>
  );
}
