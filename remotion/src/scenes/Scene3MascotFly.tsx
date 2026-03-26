import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig, Sequence, Video, staticFile } from "remotion";
import { loadFont } from "@remotion/google-fonts/PlusJakartaSans";

const { fontFamily } = loadFont("normal", { weights: ["400", "600", "700", "800"], subsets: ["latin"] });

export const Scene3MascotFly: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Mascot flies in from top-right to center-right area
  const flyProgress = interpolate(frame, [0, 60], [0, 1], { extrapolateRight: "clamp" });
  // Bezier-like path
  const mascotX = interpolate(flyProgress, [0, 0.3, 0.6, 0.85, 1], [900, 500, 200, -20, 30]);
  const mascotY = interpolate(flyProgress, [0, 0.3, 0.5, 0.8, 1], [-400, -200, -50, 20, 0]);
  const mascotRotate = interpolate(flyProgress, [0, 0.3, 0.7, 1], [-15, 8, -3, 0]);
  const mascotScale = interpolate(flyProgress, [0, 0.5, 0.85, 1], [0.3, 0.7, 1.08, 1]);
  const mascotOpacity = interpolate(frame, [0, 10], [0, 1], { extrapolateRight: "clamp" });

  // Wing flap
  const wingFlap = frame < 60 ? Math.sin(frame * 0.8) * 3 : Math.sin(frame * 0.15) * 1.5;

  // Speed lines
  const speedLineOpacity = interpolate(frame, [5, 15, 45, 55], [0, 0.8, 0.8, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Hover after landing
  const hoverY = frame > 60 ? Math.sin((frame - 60) / 10) * 6 : 0;

  // Speech bubble
  const bubbleScale = frame > 70 ? spring({ frame: frame - 70, fps, config: { damping: 10, stiffness: 200 } }) : 0;

  // Fireworks from avatar
  const fireworkStart = 65;

  // Background highlight card (faded)
  const cardOp = interpolate(frame, [0, 20], [0, 0.4], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ fontFamily }}>
      {/* Background recognition card (context) */}
      <div style={{
        position: "absolute", top: 120, left: 100, right: 500,
        background: "linear-gradient(135deg, #1e3a5f, #0f2440)",
        border: "1px solid rgba(255,255,255,0.06)",
        borderRadius: 20, padding: "48px",
        opacity: cardOp,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 32 }}>
          <div style={{ textAlign: "center" as const }}>
            <div style={{
              width: 110, height: 110, borderRadius: "50%",
              background: "linear-gradient(135deg, #38bdf8, #0284c7)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 50, border: "3px solid rgba(255,255,255,0.15)",
              position: "relative" as const,
            }}>
              👩
              {/* Fireworks */}
              {frame >= fireworkStart && [...Array(12)].map((_, i) => {
                const angle = (i * 30) * (Math.PI / 180);
                const fFrame = frame - fireworkStart;
                const dist = interpolate(fFrame, [0, 15, 35], [0, 70, 100], { extrapolateRight: "clamp" });
                const fOp = interpolate(fFrame, [0, 10, 30, 40], [0, 1, 1, 0], { extrapolateRight: "clamp" });
                const x = Math.cos(angle) * dist;
                const y = Math.sin(angle) * dist;
                const colors = ["#f59e0b", "#ef4444", "#38bdf8", "#a855f7", "#10b981", "#3b82f6"];
                return (
                  <div key={i} style={{
                    position: "absolute" as const,
                    left: "50%", top: "50%",
                    width: 8, height: 8, borderRadius: "50%",
                    background: colors[i % colors.length],
                    boxShadow: `0 0 12px ${colors[i % colors.length]}`,
                    transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`,
                    opacity: fOp,
                  }} />
                );
              })}
              {/* Expanding ring */}
              {frame >= fireworkStart && (
                <div style={{
                  position: "absolute" as const,
                  inset: -15,
                  borderRadius: "50%",
                  border: "2px solid rgba(56,189,248,0.5)",
                  transform: `scale(${interpolate(frame - fireworkStart, [0, 30], [0.5, 2], { extrapolateRight: "clamp" })})`,
                  opacity: interpolate(frame - fireworkStart, [0, 10, 30], [0, 0.8, 0], { extrapolateRight: "clamp" }),
                }} />
              )}
            </div>
            <div style={{ color: "white", fontWeight: 700, fontSize: 20, marginTop: 14 }}>Ana Beatriz</div>
            <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 14 }}>Recursos Humanos</div>
          </div>
          <div>
            <div style={{ color: "white", fontSize: 36, fontWeight: 800 }}>Integração exemplar</div>
            <div style={{ color: "rgba(255,255,255,0.5)", fontSize: 18, marginTop: 12 }}>
              Excelente trabalho na integração dos novos colaboradores!
            </div>
          </div>
        </div>
      </div>

      {/* Speed lines */}
      <div style={{
        position: "absolute",
        top: "50%",
        right: `${350 + mascotX - 150}px`,
        opacity: speedLineOpacity,
      }}>
        {[...Array(5)].map((_, i) => (
          <div key={i} style={{
            width: 40 + i * 15,
            height: 2,
            borderRadius: 4,
            marginBottom: 8,
            background: `linear-gradient(90deg, transparent, rgba(56,189,248,${0.6 - i * 0.1}))`,
            transform: `translateY(${-10 + i * 8}px)`,
          }} />
        ))}
      </div>

      {/* Sparkle trail */}
      {frame < 60 && [...Array(8)].map((_, i) => {
        const trailFrame = frame - i * 4;
        if (trailFrame < 0) return null;
        const trailProgress = interpolate(trailFrame, [0, 60], [0, 1], { extrapolateRight: "clamp" });
        const tx = interpolate(trailProgress, [0, 0.3, 0.6, 0.85, 1], [900, 500, 200, -20, 30]);
        const ty = interpolate(trailProgress, [0, 0.3, 0.5, 0.8, 1], [-400, -200, -50, 20, 0]);
        return (
          <div key={i} style={{
            position: "absolute" as const,
            right: `${350 + tx}px`,
            top: `calc(45% + ${ty}px)`,
            width: 6, height: 6,
            borderRadius: "50%",
            background: "#38bdf8",
            boxShadow: "0 0 10px #38bdf8",
            opacity: interpolate(i, [0, 7], [0.8, 0.1]),
          }} />
        );
      })}

      {/* MASCOT */}
      <div style={{
        position: "absolute",
        right: `${350 + mascotX}px`,
        top: `calc(45% + ${mascotY + hoverY}px)`,
        transform: `rotate(${mascotRotate + wingFlap}deg) scale(${mascotScale})`,
        opacity: mascotOpacity,
        transformOrigin: "center center",
      }}>
        <Video src={staticFile("images/paruru.mp4")} muted style={{
          width: 320, height: 320,
          objectFit: "contain" as const,
        }} />
      </div>

      {/* Speech bubble */}
      {frame > 70 && (
        <div style={{
          position: "absolute",
          right: 680,
          top: "30%",
          transform: `scale(${bubbleScale})`,
          transformOrigin: "bottom right",
          background: "white",
          borderRadius: 20,
          padding: "14px 28px",
          boxShadow: "0 8px 40px rgba(0,0,0,0.3)",
        }}>
          <div style={{ fontSize: 20, fontWeight: 800, color: "#1e293b", whiteSpace: "nowrap" as const }}>
            Parabéns! 👏🎉
          </div>
          <div style={{
            position: "absolute" as const,
            bottom: -8, right: 30,
            width: 16, height: 16,
            background: "white",
            transform: "rotate(45deg)",
          }} />
        </div>
      )}

      {/* Landing dust puffs */}
      {frame >= 55 && frame < 80 && [...Array(5)].map((_, i) => {
        const dFrame = frame - 58;
        const spread = interpolate(dFrame, [0, 15], [0, 30 + i * 15], { extrapolateRight: "clamp" });
        const dOp = interpolate(dFrame, [0, 5, 15], [0, 0.4, 0], { extrapolateRight: "clamp" });
        return (
          <div key={i} style={{
            position: "absolute" as const,
            right: `${380 + 30 - spread * (i % 2 === 0 ? 1 : -1)}px`,
            top: `calc(45% + 140px)`,
            width: 20 + i * 8,
            height: 10 + i * 4,
            borderRadius: "50%",
            background: "rgba(255,255,255,0.2)",
            opacity: dOp,
            transform: `translateY(${interpolate(dFrame, [0, 15], [0, -15], { extrapolateRight: "clamp" })}px)`,
          }} />
        );
      })}

      {/* Scene label */}
      <div style={{
        position: "absolute", bottom: 60, left: 60,
        opacity: interpolate(frame, [80, 95, 160, 175], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }}>
        <div style={{ color: "#38bdf8", fontSize: 14, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase" as const }}>
          MASCOTE CELEBRANDO
        </div>
        <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 16, marginTop: 6 }}>
          O mascote voa e parabeniza o colaborador reconhecido
        </div>
      </div>
    </AbsoluteFill>
  );
};
