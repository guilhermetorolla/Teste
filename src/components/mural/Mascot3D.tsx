import { useRef, useMemo } from "react";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { Float, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import mascotImg from "@/assets/mascot.png";

function MascotPlane() {
  const texture = useLoader(THREE.TextureLoader, mascotImg);
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();
    // Gentle hover and tilt
    meshRef.current.position.y = Math.sin(t * 1.2) * 0.15;
    meshRef.current.rotation.z = Math.sin(t * 0.8) * 0.06;
    meshRef.current.rotation.y = Math.sin(t * 0.5) * 0.12;
  });

  return (
    <Float speed={2} rotationIntensity={0.15} floatIntensity={0.3}>
      <mesh ref={meshRef}>
        <planeGeometry args={[2.4, 2.8]} />
        <meshBasicMaterial map={texture} transparent alphaTest={0.1} side={THREE.DoubleSide} />
      </mesh>
    </Float>
  );
}

function CoinRing({ count = 8 }: { count?: number }) {
  const groupRef = useRef<THREE.Group>(null);

  const coins = useMemo(() =>
    Array.from({ length: count }, (_, i) => ({
      angle: (i / count) * Math.PI * 2,
      radius: 2.2 + Math.random() * 0.3,
      speed: 0.3 + Math.random() * 0.2,
      yOffset: -0.5 + Math.random() * 1,
      scale: 0.12 + Math.random() * 0.06,
    })),
    [count]
  );

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y = clock.getElapsedTime() * 0.15;
  });

  return (
    <group ref={groupRef}>
      {coins.map((c, i) => (
        <CoinMesh key={i} {...c} />
      ))}
    </group>
  );
}

function CoinMesh({ angle, radius, speed, yOffset, scale }: {
  angle: number; radius: number; speed: number; yOffset: number; scale: number;
}) {
  const ref = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime() * speed + angle;
    ref.current.position.x = Math.cos(t) * radius;
    ref.current.position.z = Math.sin(t) * radius;
    ref.current.position.y = yOffset + Math.sin(t * 2) * 0.2;
    ref.current.rotation.y = t * 3;
    ref.current.rotation.x = 0.3;
  });

  return (
    <mesh ref={ref} scale={scale}>
      <cylinderGeometry args={[1, 1, 0.25, 16]} />
      <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.4} metalness={0.9} roughness={0.2} />
    </mesh>
  );
}

function FireworkParticles() {
  const particlesRef = useRef<THREE.Points>(null);
  const count = 80;

  const [positions, colors, velocities] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);
    const palette = [
      [0.23, 0.51, 0.96], [0.22, 0.74, 0.97],
      [0.96, 0.62, 0.04], [0.06, 0.73, 0.50],
      [0.66, 0.33, 0.97], [0.94, 0.27, 0.27],
    ];
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      const r = 1.5 + Math.random() * 1.5;
      pos[i * 3] = Math.sin(phi) * Math.cos(theta) * r;
      pos[i * 3 + 1] = Math.cos(phi) * r;
      pos[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * r;
      vel[i * 3] = (Math.random() - 0.5) * 0.02;
      vel[i * 3 + 1] = (Math.random() - 0.5) * 0.02;
      vel[i * 3 + 2] = (Math.random() - 0.5) * 0.02;
      const c = palette[Math.floor(Math.random() * palette.length)];
      col[i * 3] = c[0];
      col[i * 3 + 1] = c[1];
      col[i * 3 + 2] = c[2];
    }
    return [pos, col, vel];
  }, []);

  useFrame(({ clock }) => {
    if (!particlesRef.current) return;
    const geo = particlesRef.current.geometry;
    const posAttr = geo.getAttribute("position") as THREE.BufferAttribute;
    const t = clock.getElapsedTime();

    for (let i = 0; i < count; i++) {
      const baseTheta = (i / count) * Math.PI * 2 + t * 0.3;
      const basePhi = (i / count) * Math.PI + Math.sin(t + i) * 0.3;
      const r = 2 + Math.sin(t * 0.5 + i * 0.7) * 0.5;
      posAttr.setXYZ(
        i,
        Math.sin(basePhi) * Math.cos(baseTheta) * r,
        Math.cos(basePhi) * r + Math.sin(t + i) * 0.3,
        Math.sin(basePhi) * Math.sin(baseTheta) * r
      );
    }
    posAttr.needsUpdate = true;
  });

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.08} vertexColors transparent opacity={0.8} sizeAttenuation />
    </points>
  );
}

export function Mascot3D({ show = true }: { show?: boolean }) {
  if (!show) return null;

  return (
    <div style={{
      position: "absolute",
      bottom: 0,
      right: 0,
      width: 320,
      height: 360,
      zIndex: 60,
      pointerEvents: "none",
    }}>
      <Canvas
        gl={{ alpha: true, antialias: true }}
        camera={{ position: [0, 0, 5], fov: 45 }}
        style={{ background: "transparent" }}
      >
        <ambientLight intensity={0.6} />
        <directionalLight position={[3, 3, 5]} intensity={1} />
        <pointLight position={[-2, 2, 3]} intensity={0.5} color="#38bdf8" />

        <MascotPlane />
        <CoinRing />
        <FireworkParticles />
        <Sparkles count={40} scale={5} size={3} speed={0.4} color="#38bdf8" />
      </Canvas>
    </div>
  );
}
