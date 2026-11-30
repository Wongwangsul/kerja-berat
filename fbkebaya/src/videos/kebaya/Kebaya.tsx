import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildWorld, KebayaRefs } from "./world";
import { poseFrame } from "./story";
import { SEG_START, TOTAL_FRAMES, SCENE_START, CAPTIONS } from "./timings";
import { Rig } from "../../shared/Rig";
import { sstep, clamp01 } from "../../shared/kit";

export const KEBAYA_FRAMES = TOTAL_FRAMES;
const CARD_F = TOTAL_FRAMES - 70;

function Sky() {
  const scene = useThree((s) => s.scene);
  useMemo(() => { scene.background = new THREE.Color("#e6cf9e"); }, [scene]);
  return null;
}

const World: React.FC = () => {
  const { width, height } = useVideoConfig();
  const { group, refs } = useMemo(() => {
    const group = new THREE.Group();
    const refs = buildWorld(group as unknown as THREE.Scene);
    return { group, refs };
  }, []);
  return (
    <ThreeCanvas width={width} height={height} shadows="soft" gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 50, near: 0.1, far: 300, position: [0, 2.1, 5.4] }}>
      <primitive object={group} />
      <Sky />
      <Rig<KebayaRefs>
        refs={refs}
        pose={poseFrame}
        fov={50}
        lights={{
          fogColor: "#e8d3a0", fogNear: 24, fogFar: 80,
          hemiSky: "#fff4e0", hemiGround: "#8a6f4d", hemiInt: 1.05,
          sunColor: "#ffedd0", sunInt: 1.5, sunPos: [-7, 14, 10],
          fillColor: "#ffe6c4", fillInt: 0.45,
          shadowBounds: [-14, 14, 14, -10],
        }}
      />
    </ThreeCanvas>
  );
};

// ------------------------------------------------------------- teks layar
const FONT = "Arial, 'DejaVu Sans', sans-serif";
const outline = "3px 3px 0 #20301e, -3px -3px 0 #20301e, 3px -3px 0 #20301e, -3px 3px 0 #20301e, 0 6px 22px rgba(0,0,0,0.5)";

function easeOutBack(t: number) {
  const c = 1.70158;
  const u = t - 1;
  return 1 + (c + 1) * u * u * u + c * u * u;
}

const HookLine: React.FC<{ f0: number; f1: number; top: number; size: number; children: string }> = ({ f0, f1, top, size, children }) => {
  const f = useCurrentFrame();
  if (f < f0 || f > f1 + 10) return null;
  const pin = clamp01((f - f0) / 9);
  const scale = 0.6 + 0.4 * easeOutBack(pin);
  const out = 1 - sstep(f1 - 6, f1 + 10, f);
  return (
    <div style={{
      position: "absolute", left: 30, right: 30, top, textAlign: "center",
      fontFamily: FONT, fontWeight: 900, fontSize: size, letterSpacing: 1, lineHeight: 1.15,
      color: "#ffd94d", textShadow: outline, transform: `scale(${scale})`, opacity: out,
    }}>{children}</div>
  );
};

const Captions: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= CARD_F) return null;
  const cap = CAPTIONS.find((c) => f >= c.f0 && f <= c.f1);
  if (!cap) return null;
  return (
    <div style={{
      position: "absolute", left: 60, right: 60, top: 1455, textAlign: "center",
      fontFamily: FONT, fontWeight: 800, fontSize: 46, lineHeight: 1.28,
      color: "#ffffff", textShadow: "2px 2px 0 #1c1c1c, -2px -2px 0 #1c1c1c, 2px -2px 0 #1c1c1c, -2px 2px 0 #1c1c1c, 0 4px 16px rgba(0,0,0,0.6)",
    }}>{cap.t}</div>
  );
};

/** Sapuan malam untuk adegan 1 & 4 (menjahit tiga malam). */
const NightWash: React.FC = () => {
  const f = useCurrentFrame();
  const inScene = (i: number) => {
    const a = SCENE_START[i];
    const b = i + 1 < SCENE_START.length ? SCENE_START[i + 1] : TOTAL_FRAMES;
    return f >= a && f < b;
  };
  let o = 0;
  if (inScene(0)) o = 0.52 * Math.min(sstep(SCENE_START[0], SCENE_START[0] + 18, f), 1);
  if (inScene(3)) o = 0.56;
  if (o <= 0.01) return null;
  return <div style={{
    position: "absolute", inset: 0, opacity: o, pointerEvents: "none",
    background: "radial-gradient(ellipse at 50% 42%, rgba(24,32,64,0.42) 0%, rgba(10,14,34,0.92) 88%)",
  }} />;
};

const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  if (f < CARD_F) return null;
  const dark = 0.46 * sstep(CARD_F, CARD_F + 26, f);
  const tin = sstep(CARD_F + 12, CARD_F + 40, f);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, backgroundColor: `rgba(14,12,20,${dark})` }} />
      <div style={{ position: "absolute", left: 40, right: 40, top: 660, textAlign: "center", opacity: tin }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 84, color: "#ffffff", textShadow: outline, letterSpacing: 1, lineHeight: 1.12 }}>JAHITAN</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 84, color: "#ffd94d", textShadow: outline, letterSpacing: 1, lineHeight: 1.12 }}>SEORANG IBU</div>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 36, color: "#f3e9d2", textShadow: "0 2px 10px rgba(0,0,0,0.7)", marginTop: 50, lineHeight: 1.5 }}>
          Cinta yang tak pernah mengaku —<br />cukup sampai lewat jahitan.
        </div>
        <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 27, color: "#cbbfa5", textShadow: "0 2px 8px rgba(0,0,0,0.7)", marginTop: 34 }}>
          Kisah fiksi orisinal
        </div>
      </div>
    </>
  );
};

export const KebayaIbu: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#e6cf9e" }}>
    <World />
    <NightWash />
    <HookLine f0={10} f1={SEG_START[1] - 16} top={104} size={92}>TIGA MALAM{"\n"}TANPA TIDUR</HookLine>
    <HookLine f0={40} f1={SEG_START[1] - 16} top={330} size={52}>UNTUK GADIS YANG TAK TAHU SIAPA DIRINYA</HookLine>
    <Captions />
    <EndCard />
  </AbsoluteFill>
);
