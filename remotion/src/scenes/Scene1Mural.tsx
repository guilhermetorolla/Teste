import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig, Sequence } from "remotion";
import { loadFont } from "@remotion/google-fonts/PlusJakartaSans";

const { fontFamily } = loadFont("normal", { weights: ["400", "600", "700", "800"], subsets: ["latin"] });

export const Scene1Mural: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleY = interpolate(spring({ frame, fps, config: { damping: 20, stiffness: 180 } }), [0, 1], [60, 0]);
  const titleOp = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" });
  const subtitleOp = interpolate(frame, [15, 35], [0, 1], { extrapolateRight: "clamp" });
  const subtitleY = interpolate(spring({ frame: frame - 15, fps, config: { damping: 20 } }), [0, 1], [40, 0]);

  const cardScale = spring({ frame: frame - 30, fps, config: { damping: 15, stiffness: 200 } });
  const cardOp = interpolate(frame, [30, 45], [0, 1], { extrapolateRight: "clamp" });

  const statsOp = interpolate(frame, [50, 65], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ fontFamily }}>
      {/* Header bar */}
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, height: 80,
        background: "linear-gradient(90deg, rgba(0,0,0,0.4), rgba(0,0,0,0.2))",
        borderBottom: "1px solid rgba(255,255,255,0.05)",
        display: "flex", alignItems: "center", padding: "0 60px",
        opacity: interpolate(frame, [0, 15], [0, 1], { extrapolateRight: "clamp" }),
      }}>
        <div style={{
          width: 44, height: 44, borderRadius: 12,
          background: "linear-gradient(135deg, #1e40af, #38bdf8)",
          display: "flex", alignItems: "center", justifyContent: "center",
          marginRight: 16, boxShadow: "0 4px 20px rgba(30,64,175,0.3)",
        }}>
          <span style={{ fontSize: 22 }}>✨</span>
        </div>
        <div>
          <div style={{ color: "white", fontWeight: 700, fontSize: 18 }}>Mural de Reconhecimento</div>
          <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 12 }}>Todos os setores</div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 16, alignItems: "center" }}>
          <div style={{
            padding: "6px 16px", borderRadius: 20,
            background: "rgba(16,185,129,0.15)", border: "1px solid rgba(16,185,129,0.2)",
            color: "#34d399", fontSize: 12, fontWeight: 600,
          }}>⚡ Automação ativa</div>
          <div style={{ color: "rgba(255,255,255,0.5)", fontSize: 14, fontFamily: "monospace" }}>14:32:08</div>
        </div>
      </div>

      {/* Main content */}
      <div style={{
        position: "absolute", top: 100, left: 60, right: 420,
        display: "flex", flexDirection: "column", gap: 24,
      }}>
        {/* Stats */}
        <div style={{
          display: "flex", gap: 16, opacity: statsOp,
          transform: `translateY(${interpolate(statsOp, [0, 1], [20, 0])}px)`,
        }}>
          {[
            { label: "Feedbacks hoje", value: "12", color: "#3b82f6" },
            { label: "Coins hoje", value: "245", color: "#38bdf8" },
            { label: "Total geral", value: "1.284", color: "#10b981" },
          ].map((s, i) => (
            <div key={i} style={{
              flex: 1, padding: "20px 24px", borderRadius: 16,
              background: `linear-gradient(135deg, ${s.color}15, ${s.color}05)`,
              border: `1px solid ${s.color}15`,
            }}>
              <div style={{ fontSize: 32, fontWeight: 800, color: "white" }}>{s.value}</div>
              <div style={{ fontSize: 13, color: "rgba(255,255,255,0.4)", marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Highlight Card placeholder */}
        <div style={{
          borderRadius: 20, overflow: "hidden",
          opacity: cardOp,
          transform: `scale(${cardScale})`,
          background: "linear-gradient(135deg, #1e3a5f, #162d4a, #0f1f35)",
          border: "1px solid rgba(255,255,255,0.06)",
          padding: "48px 52px",
        }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 40 }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div style={{
                width: 100, height: 100, borderRadius: "50%",
                background: "linear-gradient(135deg, #38bdf8, #1e40af)",
                border: "3px solid rgba(255,255,255,0.15)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 40,
              }}>👩</div>
              <div style={{ color: "white", fontWeight: 700, fontSize: 18, marginTop: 12 }}>Ana Beatriz</div>
              <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 13 }}>Recursos Humanos</div>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
                <span style={{
                  padding: "6px 16px", borderRadius: 20,
                  background: "rgba(255,255,255,0.1)", color: "white",
                  fontSize: 13, fontWeight: 700,
                }}>🏆 Reconhecimento</span>
                <span style={{
                  padding: "6px 16px", borderRadius: 20,
                  background: "rgba(56,189,248,0.15)", color: "#38bdf8",
                  fontSize: 16, fontWeight: 800,
                }}>🪙 +15</span>
              </div>
              <div style={{ color: "white", fontSize: 32, fontWeight: 800, lineHeight: 1.2 }}>
                Integração exemplar
              </div>
              <div style={{ color: "rgba(255,255,255,0.6)", fontSize: 17, marginTop: 12, lineHeight: 1.6 }}>
                Excelente trabalho na integração dos novos colaboradores!
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sidebar */}
      <div style={{
        position: "absolute", top: 80, right: 0, bottom: 0, width: 380,
        borderLeft: "1px solid rgba(255,255,255,0.05)",
        background: "rgba(0,0,0,0.2)",
        padding: "28px",
        opacity: interpolate(frame, [40, 60], [0, 1], { extrapolateRight: "clamp" }),
      }}>
        <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 11, fontWeight: 700, letterSpacing: 2, marginBottom: 20, textTransform: "uppercase" }}>
          👑 Top Reconhecidos
        </div>
        {["Carlos Eduardo", "Ana Beatriz", "Rafael Mendes", "Fernanda O."].map((name, i) => (
          <div key={i} style={{
            display: "flex", alignItems: "center", gap: 12, padding: "10px 12px", borderRadius: 12,
            marginBottom: 6,
            opacity: interpolate(frame, [50 + i * 8, 60 + i * 8], [0, 1], { extrapolateRight: "clamp" }),
            transform: `translateX(${interpolate(frame, [50 + i * 8, 65 + i * 8], [30, 0], { extrapolateRight: "clamp" })}px)`,
          }}>
            <div style={{
              width: 28, height: 28, borderRadius: "50%", fontSize: 10, fontWeight: 800,
              display: "flex", alignItems: "center", justifyContent: "center",
              background: i === 0 ? "linear-gradient(135deg, #f59e0b, #d97706)" :
                         i === 1 ? "linear-gradient(135deg, #94a3b8, #64748b)" :
                         i === 2 ? "linear-gradient(135deg, #f97316, #ea580c)" : "rgba(255,255,255,0.1)",
              color: i < 3 ? "black" : "rgba(255,255,255,0.5)",
            }}>{i + 1}</div>
            <div style={{
              width: 36, height: 36, borderRadius: "50%",
              background: `hsl(${200 + i * 30}, 60%, 50%)`,
              border: i === 0 ? "2px solid rgba(245,158,11,0.4)" : "1px solid rgba(255,255,255,0.1)",
            }} />
            <div style={{ flex: 1, color: "white", fontSize: 14, fontWeight: 600 }}>{name}</div>
            <div style={{ color: "#38bdf8", fontSize: 13, fontWeight: 700 }}>🪙 {[20, 15, 10, 8][i]}</div>
          </div>
        ))}
      </div>

      {/* Scene title overlay */}
      <Sequence from={0} durationInFrames={40}>
        <div style={{
          position: "absolute", bottom: 80, left: 60,
          opacity: titleOp,
          transform: `translateY(${titleY}px)`,
        }}>
          <div style={{ fontSize: 14, color: "#38bdf8", fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", marginBottom: 8 }}>
            RECONHECE PLATFORM
          </div>
        </div>
      </Sequence>
    </AbsoluteFill>
  );
};
