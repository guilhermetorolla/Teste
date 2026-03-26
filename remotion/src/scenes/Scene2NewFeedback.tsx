import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig, Sequence } from "remotion";
import { loadFont } from "@remotion/google-fonts/PlusJakartaSans";

const { fontFamily } = loadFont("normal", { weights: ["400", "600", "700", "800"], subsets: ["latin"] });

export const Scene2NewFeedback: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pulseGlow = 0.3 + Math.sin(frame / 8) * 0.15;

  return (
    <AbsoluteFill style={{ fontFamily }}>
      {/* Notification pulse */}
      <div style={{
        position: "absolute",
        top: "50%", left: "50%",
        transform: "translate(-50%, -50%)",
        width: 300, height: 300,
        borderRadius: "50%",
        background: `radial-gradient(circle, rgba(56,189,248,${pulseGlow}), transparent 70%)`,
        opacity: interpolate(frame, [0, 15, 60, 80], [0, 1, 1, 0], { extrapolateRight: "clamp" }),
      }} />

      {/* "Novo feedback!" notification card */}
      <div style={{
        position: "absolute",
        top: "50%", left: "50%",
        transform: `translate(-50%, -50%) scale(${spring({ frame, fps, config: { damping: 12, stiffness: 180 } })})`,
        background: "linear-gradient(135deg, #1e3a5f, #0f2440)",
        border: "2px solid rgba(56,189,248,0.3)",
        borderRadius: 24,
        padding: "48px 64px",
        textAlign: "center" as const,
        boxShadow: `0 0 80px rgba(56,189,248,${pulseGlow}), 0 20px 60px rgba(0,0,0,0.5)`,
      }}>
        <div style={{
          fontSize: 52,
          marginBottom: 16,
          transform: `rotate(${Math.sin(frame / 6) * 8}deg)`,
        }}>🔔</div>
        <div style={{
          fontSize: 36, fontWeight: 800, color: "white", marginBottom: 12,
          opacity: interpolate(frame, [10, 25], [0, 1], { extrapolateRight: "clamp" }),
        }}>Novo Feedback!</div>
        <div style={{
          fontSize: 18, color: "rgba(255,255,255,0.5)",
          opacity: interpolate(frame, [20, 35], [0, 1], { extrapolateRight: "clamp" }),
        }}>Um reconhecimento acabou de ser enviado</div>

        {/* Sender → Receiver */}
        <Sequence from={30}>
          <div style={{
            display: "flex", alignItems: "center", gap: 24,
            justifyContent: "center", marginTop: 32,
            opacity: interpolate(frame - 30, [0, 15], [0, 1], { extrapolateRight: "clamp" }),
            transform: `translateY(${interpolate(frame - 30, [0, 15], [20, 0], { extrapolateRight: "clamp" })}px)`,
          }}>
            <div style={{ textAlign: "center" as const }}>
              <div style={{
                width: 64, height: 64, borderRadius: "50%",
                background: "linear-gradient(135deg, #3b82f6, #1d4ed8)",
                margin: "0 auto 8px", display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 28, border: "2px solid rgba(255,255,255,0.1)",
              }}>👨</div>
              <div style={{ color: "white", fontSize: 14, fontWeight: 600 }}>Carlos</div>
            </div>
            <div style={{
              fontSize: 28, color: "#38bdf8",
              transform: `translateX(${Math.sin(frame / 5) * 4}px)`,
            }}>→</div>
            <div style={{ textAlign: "center" as const }}>
              <div style={{
                width: 64, height: 64, borderRadius: "50%",
                background: "linear-gradient(135deg, #38bdf8, #0284c7)",
                margin: "0 auto 8px", display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 28, border: "2px solid rgba(255,255,255,0.1)",
              }}>👩</div>
              <div style={{ color: "white", fontSize: 14, fontWeight: 600 }}>Ana Beatriz</div>
            </div>
          </div>
        </Sequence>

        {/* Coins badge */}
        <Sequence from={50}>
          <div style={{
            marginTop: 24,
            display: "inline-flex", alignItems: "center", gap: 8,
            background: "rgba(56,189,248,0.15)", border: "1px solid rgba(56,189,248,0.3)",
            borderRadius: 20, padding: "8px 24px",
            transform: `scale(${spring({ frame: frame - 50, fps, config: { damping: 8, stiffness: 200 } })})`,
          }}>
            <span style={{ fontSize: 22 }}>🪙</span>
            <span style={{ fontSize: 24, fontWeight: 800, color: "#38bdf8" }}>+15 Coins</span>
          </div>
        </Sequence>
      </div>
    </AbsoluteFill>
  );
};
