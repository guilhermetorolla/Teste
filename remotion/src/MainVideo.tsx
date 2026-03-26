import { AbsoluteFill, Sequence, useCurrentFrame, interpolate } from "remotion";
import { TransitionSeries, springTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { Scene1Mural } from "./scenes/Scene1Mural";
import { Scene2NewFeedback } from "./scenes/Scene2NewFeedback";
import { Scene3MascotFly } from "./scenes/Scene3MascotFly";
import { Scene4Celebration } from "./scenes/Scene4Celebration";
import { Scene5Outro } from "./scenes/Scene5Outro";

export const MainVideo: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0f1a" }}>
      {/* Persistent animated background */}
      <AbsoluteFill>
        <PersistentBg frame={frame} />
      </AbsoluteFill>

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={120}>
          <Scene1Mural />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={springTiming({ config: { damping: 200 }, durationInFrames: 20 })}
        />
        <TransitionSeries.Sequence durationInFrames={100}>
          <Scene2NewFeedback />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={springTiming({ config: { damping: 200 }, durationInFrames: 15 })}
        />
        <TransitionSeries.Sequence durationInFrames={180}>
          <Scene3MascotFly />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={springTiming({ config: { damping: 200 }, durationInFrames: 20 })}
        />
        <TransitionSeries.Sequence durationInFrames={120}>
          <Scene4Celebration />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={springTiming({ config: { damping: 200 }, durationInFrames: 15 })}
        />
        <TransitionSeries.Sequence durationInFrames={100}>
          <Scene5Outro />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};

const PersistentBg: React.FC<{ frame: number }> = ({ frame }) => {
  const drift = Math.sin(frame / 60) * 20;
  const drift2 = Math.cos(frame / 80) * 15;

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          width: 600,
          height: 600,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(59,130,246,0.08), transparent 70%)",
          left: `${20 + drift * 0.5}%`,
          top: `${10 + drift2 * 0.5}%`,
          filter: "blur(80px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 500,
          height: 500,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(56,189,248,0.06), transparent 70%)",
          right: `${15 - drift * 0.3}%`,
          bottom: `${20 - drift2 * 0.3}%`,
          filter: "blur(60px)",
        }}
      />
      {/* Grid overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.02,
          backgroundImage: `linear-gradient(rgba(59,130,246,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.5) 1px, transparent 1px)`,
          backgroundSize: "60px 60px",
          transform: `translate(${drift}px, ${drift2}px)`,
        }}
      />
    </AbsoluteFill>
  );
};
