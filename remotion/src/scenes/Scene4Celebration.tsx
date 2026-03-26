import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig, Video, staticFile } from "remotion";
import { loadFont } from "@remotion/google-fonts/PlusJakartaSans";

const { fontFamily } = loadFont("normal", { weights: ["400", "600", "700", "800"], subsets: ["latin"] });

// Confetti particle
interface Particle {
  x: number; delay: number; duration: number; size: number; color: string; rotation: number; drift: number;
}

const PARTICLES: Particle[] = Array.from({ length: 50 }, (_, i) => ({
  x: (i / 50) * 100 + Math.random() * 2,
  delay: Math.random() * 20,
  duration: 50 + Math.random() * 40,
  size: 6 + Math.random() * 10,
  color: ["#3b82f6", "#38bdf8", "#f59e0b", "#10b981", "#a855f7", "#ef4444"][Math.floor(Math.random() * 6)],
  rotation: Math.random() * 360,
  drift: -40 + Math.random() * 80,
}));

export const Scene4Celebration: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const hoverY = Math.sin(frame / 12) * 8;

  return (
    <AbsoluteFill style={{ fontFamily }}>
      {/* Flash */}
      <div style={{
        position: "absolute", inset: 0,
        background: "radial-gradient(circle at 50% 40%, rgba(56,189,248,0.2), transparent 60%)",
        opacity: interpolate(frame, [0, 10, 30], [1, 0.8, 0], { extrapolateRight: "clamp" }),
      }} />

      {/* Confetti */}
      {PARTICLES.map((p, i) => {
        const pFrame = frame - p.delay;
        if (pFrame < 0) return null;
        const progress = Math.min(pFrame / p.duration, 1);
        const y = progress * 1200 - 50;
        const rot = p.rotation + progress * 720;
        const op = progress > 0.8 ? 1 - (progress - 0.8) / 0.2 : 1;
        return (
          <div key={i} style={{
            position: "absolute" as const,
            left: `${p.x + progress * p.drift * 0.3}%`,
            top: y,
            width: p.size * 0.7,
            height: p.size,
            borderRadius: i % 3 === 0 ? "50%" : 2,
            background: p.color,
            boxShadow: `0 0 6px ${p.color}`,
            transform: `rotate(${rot}deg)`,
            opacity: op,
          }} />
        );
      })}

      {/* Central content */}
      <div style={{
        position: "absolute",
        top: "50%", left: "50%",
        transform: `translate(-50%, -50%)`,
        display: "flex", alignItems: "center", gap: 60,
      }}>
        {/* Avatar with fireworks */}
        <div style={{
          position: "relative",
          transform: `scale(${spring({ frame, fps, config: { damping: 12 } })})`,
        }}>
          {/* Outer glow ring */}
          <div style={{
            position: "absolute", inset: -20, borderRadius: "50%",
            background: "radial-gradient(circle, rgba(56,189,248,0.3), transparent 70%)",
            opacity: 0.5 + Math.sin(frame / 8) * 0.3,
          }} />
          <div style={{
            width: 160, height: 160, borderRadius: "50%",
            background: "linear-gradient(135deg, #38bdf8, #0284c7)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 72, border: "4px solid rgba(255,255,255,0.2)",
            boxShadow: "0 0 60px rgba(56,189,248,0.4)",
            position: "relative" as const,
          }}>
            👩
            {/* Firework particles orbiting */}
            {[...Array(8)].map((_, i) => {
              const angle = (i * 45 + frame * 3) * (Math.PI / 180);
              const radius = 100 + Math.sin(frame / 10 + i) * 15;
              const colors = ["#f59e0b", "#ef4444", "#38bdf8", "#a855f7", "#10b981", "#3b82f6", "#f472b6", "#facc15"];
              return (
                <div key={i} style={{
                  position: "absolute" as const,
                  left: "50%", top: "50%",
                  width: 8, height: 8, borderRadius: "50%",
                  background: colors[i],
                  boxShadow: `0 0 10px ${colors[i]}`,
                  transform: `translate(calc(-50% + ${Math.cos(angle) * radius}px), calc(-50% + ${Math.sin(angle) * radius}px))`,
                }} />
              );
            })}
          </div>
          <div style={{ textAlign: "center" as const, marginTop: 16 }}>
            <div style={{ color: "white", fontWeight: 800, fontSize: 22 }}>Ana Beatriz Costa</div>
            <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 14 }}>Recursos Humanos</div>
          </div>
        </div>

        {/* Recognition text */}
        <div style={{
          maxWidth: 500,
          opacity: interpolate(frame, [15, 30], [0, 1], { extrapolateRight: "clamp" }),
          transform: `translateX(${interpolate(frame, [15, 35], [40, 0], { extrapolateRight: "clamp" })}px)`,
        }}>
          <div style={{
            fontSize: 42, fontWeight: 800, color: "white", lineHeight: 1.2,
          }}>
            Integração exemplar 🏆
          </div>
          <div style={{
            fontSize: 18, color: "rgba(255,255,255,0.5)", marginTop: 16, lineHeight: 1.6,
          }}>
            Excelente trabalho na integração dos novos colaboradores!
          </div>
          <div style={{
            marginTop: 20,
            display: "inline-flex", alignItems: "center", gap: 10,
            background: "rgba(56,189,248,0.15)",
            border: "1px solid rgba(56,189,248,0.25)",
            borderRadius: 16, padding: "10px 24px",
          }}>
            <span style={{ fontSize: 28 }}>🪙</span>
            <span style={{ fontSize: 28, fontWeight: 800, color: "#38bdf8" }}>+15 Coins</span>
          </div>
        </div>
      </div>

      {/* Mascot hovering bottom right */}
      <div style={{
        position: "absolute", bottom: 40, right: 80,
        transform: `translateY(${hoverY}px)`,
        opacity: interpolate(frame, [20, 35], [0, 1], { extrapolateRight: "clamp" }),
      }}>
        <Video src={staticFile("images/paruru.mp4")} muted style={{ width: 200, height: 200, objectFit: "contain" as const }} />
        {/* Bubble */}
        <div style={{
          position: "absolute", top: -50, left: -40,
          background: "white", borderRadius: 16, padding: "10px 20px",
          boxShadow: "0 8px 30px rgba(0,0,0,0.3)",
          transform: `scale(${spring({ frame: frame - 40, fps, config: { damping: 10 } })})`,
        }}>
          <div style={{ fontSize: 16, fontWeight: 800, color: "#1e293b", whiteSpace: "nowrap" as const }}>
            Parabéns! 👏🎉
          </div>
          <div style={{
            position: "absolute" as const, bottom: -6, right: 24,
            width: 12, height: 12, background: "white",
            transform: "rotate(45deg)",
          }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
