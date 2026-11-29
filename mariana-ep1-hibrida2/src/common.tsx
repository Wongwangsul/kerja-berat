import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { SceneDef } from "./data";

// ---------- util deterministik (TANPA Math.random) ----------
export const srand = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
/** progres 0..1 antara dua waktu global (detik) */
export const seg = (gt: number, a: number, b: number) => clamp01((gt - a) / (b - a));
/** ease halus */
export const ease = (p: number) => p * p * (3 - 2 * p);
export const easeOut = (p: number) => 1 - Math.pow(1 - p, 3);

export const FONT = "Arial, 'DejaVu Sans', 'Liberation Sans', sans-serif";
export const INK = "#eaf6ff";
export const CYAN = "#6ee7ff";
export const SOFT = "#9fc6e8";
export const WARM = "#ffd166";
export const PINK = "#ffb7c9";
export const DANGER = "#ff7a7a";

export interface SP {
  gt: number; // waktu global (detik)
  s: SceneDef;
  frame: number;
}

export const useSP = (s: SceneDef): SP => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return { gt: s.start + frame / fps, s, frame };
};

/** fade masuk/keluar adegan (0,4 dtk) */
export const sceneOpacity = (gt: number, s: SceneDef) => {
  const fin = interpolate(gt, [s.start, s.start + 0.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fout = interpolate(gt, [s.end - 0.4, s.end], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return Math.min(fin, fout);
};

export const SceneShell: React.FC<{ s: SceneDef; gt: number; children: React.ReactNode }> = ({ s, gt, children }) => (
  <AbsoluteFill style={{ opacity: sceneOpacity(gt, s), fontFamily: FONT, color: INK, overflow: "hidden" }}>
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${s.bgTop} 0%, ${s.bgBottom} 100%)` }} />
    {children}
  </AbsoluteFill>
);

/** Salju laut deterministik */
export const Snow: React.FC<{ intensity: number; seedBase?: number; dark?: boolean }> = ({ intensity, seedBase = 7, dark }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const n = Math.round(30 + intensity * 90);
  const dots = [];
  for (let i = 0; i < n; i++) {
    const rx = srand(seedBase + i * 3 + 1);
    const ry = srand(seedBase + i * 3 + 2);
    const rz = srand(seedBase + i * 3 + 3);
    const speed = 6 + rz * 16; // px/dtk
    const size = 1.5 + rz * 3.5;
    const y = ((ry * 1080 + t * speed) % 1120) - 20;
    const x = rx * 1920 + Math.sin(t * 0.5 + i) * 12;
    const op = (0.12 + rz * 0.4) * (dark ? 0.8 : 1);
    dots.push(<div key={i} style={{ position: "absolute", left: x, top: y, width: size, height: size, borderRadius: "50%", background: "#cfeaff", opacity: op }} />);
  }
  return <AbsoluteFill style={{ pointerEvents: "none" }}>{dots}</AbsoluteFill>;
};

/** elemen yang muncul pada waktu global `at` (detik), dengan geser naik halus */
export const Reveal: React.FC<{
  gt: number; at: number; dur?: number; dy?: number;
  style?: React.CSSProperties; children: React.ReactNode;
}> = ({ gt, at, dur = 0.6, dy = 26, style, children }) => {
  const p = easeOut(seg(gt, at, at + dur));
  return (
    <div style={{ opacity: p, transform: `translateY(${(1 - p) * dy}px)`, ...style }}>
      {children}
    </div>
  );
};

/** chip label kecil */
export const Chip: React.FC<{ children: React.ReactNode; color?: string; size?: number }> = ({ children, color = CYAN, size = 30 }) => (
  <div style={{
    display: "inline-block", padding: "10px 22px", borderRadius: 999,
    border: `2px solid ${color}`, color, background: "rgba(2,12,24,0.55)",
    fontSize: size, fontWeight: 700, letterSpacing: 1,
  }}>{children}</div>
);

/** angka bintang raksasa */
export const BigNum: React.FC<{ children: React.ReactNode; size?: number; color?: string }> = ({ children, size = 190, color = INK }) => (
  <div style={{ fontSize: size, fontWeight: 900, lineHeight: 1.02, color, letterSpacing: -1, textShadow: "0 6px 40px rgba(0,0,0,0.6)" }}>{children}</div>
);

export const Caption: React.FC<{ children: React.ReactNode; size?: number; color?: string; weight?: number }> = ({ children, size = 40, color = SOFT, weight = 600 }) => (
  <div style={{ fontSize: size, fontWeight: weight, color, lineHeight: 1.3 }}>{children}</div>
);

/** garis dasar laut sederhana (siluet SVG lebar penuh) */
export const SeaFloor: React.FC<{ y?: number; color?: string; seed?: number; rough?: number }> = ({ y = 950, color = "#0a1626", seed = 3, rough = 26 }) => {
  const pts: string[] = [];
  const n = 24;
  for (let i = 0; i <= n; i++) {
    const x = (i / n) * 1920;
    const yy = y + (srand(seed + i) - 0.5) * rough * 2 - Math.abs(Math.sin(i * 1.7 + seed)) * rough * 0.4;
    pts.push(`${i === 0 ? "M" : "L"}${x.toFixed(0)},${yy.toFixed(0)}`);
  }
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
      <path d={`${pts.join(" ")} L1920,1080 L0,1080 Z`} fill={color} />
    </svg>
  );
};

/** penghitung angka yang naik dari 0 ke target antara dua waktu global */
export const countUp = (gt: number, a: number, b: number, target: number) => {
  const p = easeOut(seg(gt, a, b));
  return Math.round(target * p);
};

export const fmtID = (n: number) => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
