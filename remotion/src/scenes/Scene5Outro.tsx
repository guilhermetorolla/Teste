import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig, Video, staticFile } from "remotion";
import { loadFont } from "@remotion/google-fonts/PlusJakartaSans";

const { fontFamily } = loadFont("normal", { weights: ["400", "600", "700", "800"], subsets: ["latin"] });

export const Scene5Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scale = spring({ frame, fps, config: { damping: 15, stiffness: 150 } });
  const textOp = interpolate(frame, [15, 30], [0, 1], { extrapolateRight: "clamp" });
  const subOp = interpolate(frame, [25, 40], [0, 1], { extrapolateRight: "clamp" });
  const hoverY = Math.sin(frame / 14) * 5;

  return (
    <AbsoluteFill style={{ fontFamily }}>
      {/* Center brand */}
      <div style={{
        position: "absolute", top: "50%", left: "50%",
        transform: `translate(-50%, -50%)`,
        textAlign: "center" as const,
      }}>
        {/* Logo icon */}
        <div style={{
          width: 90, height: 90, borderRadius: 24, margin: "0 auto 32px",
          background: "linear-gradient(135deg, #1e40af, #38bdf8)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 42, boxShadow: "0 8px 40px rgba(30,64,175,0.4)",
          transform: `scale(${scale})`,
        }}>✨</div>

        <div style={{
          fontSize: 56, fontWeight: 800, color: "white",
          opacity: textOp,
          transform: `translateY(${interpolate(textOp, [0, 1], [20, 0])}px)`,
        }}>
          Reconhece
        </div>
        <div style={{
          fontSize: 20, color: "rgba(255,255,255,0.4)", marginTop: 12,
          opacity: subOp,
          fontWeight: 500,
        }}>
          Reconhecer é transformar. Cada feedback fortalece nossa cultura. 💚
        </div>

        {/* Feature pills */}
        <div style={{
          display: "flex", gap: 16, justifyContent: "center", marginTop: 40,
          opacity: interpolate(frame, [35, 50], [0, 1], { extrapolateRight: "clamp" }),
        }}>
          {["Mural ao Vivo", "Fogos & Celebração", "Mascote Animado"].map((text, i) => (
            <div key={i} style={{
              padding: "10px 24px", borderRadius: 20,
              background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)",
              color: "rgba(255,255,255,0.7)", fontSize: 14, fontWeight: 600,
              transform: `translateY(${interpolate(frame, [35 + i * 5, 50 + i * 5], [15, 0], { extrapolateRight: "clamp" })}px)`,
            }}>{text}</div>
          ))}
        </div>
      </div>

      {/* Mascot in corner */}
      <div style={{
        position: "absolute", bottom: 40, right: 60,
        opacity: interpolate(frame, [30, 45], [0, 1], { extrapolateRight: "clamp" }),
        transform: `translateY(${hoverY}px)`,
      }}>
        <Video src={staticFile("images/paruru.mp4")} muted style={{ width: 160, height: 160, objectFit: "contain" as const }} />
      </div>
    </AbsoluteFill>
  );
};
