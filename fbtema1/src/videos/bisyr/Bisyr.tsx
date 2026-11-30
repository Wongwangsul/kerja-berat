import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildWorld, BisyrRefs } from "./world";
import { poseFrame, TOTAL_FRAMES, HOOK1, HOOK2, CARD_F } from "./story";
import { Rig } from "../../shared/Rig";
import { sstep, clamp01 } from "../../shared/kit";

export const BISYR_FRAMES = TOTAL_FRAMES;

function Sky() {
  const scene = useThree((s) => s.scene);
  useMemo(() => { scene.background = new THREE.Color("#a9d2e8"); }, [scene]);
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
    <ThreeCanvas width={width} height={height} shadows="soft" gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 50, near: 0.1, far: 300, position: [0, 2.2, 6] }}>
      <primitive object={group} />
      <Sky />
      <Rig<BisyrRefs>
        refs={refs}
        pose={poseFrame}
        fov={50}
        lights={{
          fogColor: "#cfe0ea", fogNear: 26, fogFar: 85,
          hemiSky: "#fff4e0", hemiGround: "#8a6f4d", hemiInt: 1.0,
          sunColor: "#ffedd0", sunInt: 1.55, sunPos: [-8, 15, 9],
          fillColor: "#ffe6c4", fillInt: 0.4,
          shadowBounds: [-16, 16, 16, -12],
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

const HookLine: React.FC<{ range: { f0: number; f1: number }; top: number; children: string }> = ({ range, top, children }) => {
  const f = useCurrentFrame();
  if (f < range.f0 || f > range.f1 + 10) return null;
  const pin = clamp01((f - range.f0) / 9);
  const scale = 0.6 + 0.4 * easeOutBack(pin);
  const out = 1 - sstep(range.f1 - 6, range.f1 + 10, f);
  return (
    <div style={{
      position: "absolute", left: 0, right: 0, top, textAlign: "center",
      fontFamily: FONT, fontWeight: 900, fontSize: 96, letterSpacing: 1,
      color: "#ffd94d", textShadow: outline, transform: `scale(${scale})`, opacity: out,
    }}>{children}</div>
  );
};

const CAPTIONS: { t: string; f0: number; f1: number }[] = [
  { t: "Seorang lelaki miskin", f0: 9, f1: 56 },
  { t: "mendatangi Bisyr ibn al-Harits", f0: 56, f1: 141 },
  { t: "zahid besar Baghdad", f0: 141, f1: 207 },
  { t: "Dengan suara berat ia berkata:", f0: 207, f1: 257 },
  { t: "Wahai Abu Nashr,", f0: 293, f1: 339 },
  { t: "doakanlah aku kepada Allah", f0: 339, f1: 410 },
  { t: "Kemiskinan dan tanggungan keluargaku", f0: 410, f1: 475 },
  { t: "sungguh telah memberatkanku", f0: 475, f1: 523 },
  { t: "Jawaban Bisyr tak terduga", f0: 545, f1: 616 },
  { t: "Ia berkata:", f0: 616, f1: 664 },
  { t: "Jika keluargamu berkata:", f0: 664, f1: 704 },
  { t: "kita tidak punya tepung", f0: 704, f1: 755 },
  { t: "dan tidak ada roti", f0: 755, f1: 793 },
  { t: "saat itulah berdoalah", f0: 793, f1: 832 },
  { t: "engkau sendiri kepada Allah", f0: 832, f1: 911 },
  { t: "Sungguh, doamu lebih utama", f0: 911, f1: 958 },
  { t: "daripada doaku", f0: 958, f1: 997 },
  { t: "Allah berfirman:", f0: 1030, f1: 1088 },
  { t: "Siapakah yang mengabulkan doa", f0: 1088, f1: 1131 },
  { t: "orang yang terdesak", f0: 1131, f1: 1180 },
  { t: "ketika ia berdoa kepada-Nya?", f0: 1180, f1: 1240 },
  { t: "Maka jangan remehkan doamu sendiri", f0: 1271, f1: 1342 },
  { t: "di puncak kebutuhanmu", f0: 1342, f1: 1393 },
  { t: "Di situlah pintu ijabah paling dekat", f0: 1393, f1: 1448 },
];

const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const cap = CAPTIONS.find((c) => f >= c.f0 && f <= c.f1);
  if (!cap) return null;
  return (
    <div style={{
      position: "absolute", left: 60, right: 60, top: 1470, textAlign: "center",
      fontFamily: FONT, fontWeight: 800, fontSize: 47, lineHeight: 1.25,
      color: "#ffffff", textShadow: "2px 2px 0 #1c1c1c, -2px -2px 0 #1c1c1c, 2px -2px 0 #1c1c1c, -2px 2px 0 #1c1c1c, 0 4px 16px rgba(0,0,0,0.6)",
    }}>{cap.t}</div>
  );
};

const WarmWash: React.FC = () => {
  const f = useCurrentFrame();
  const o = 0.22 * sstep(1398, 1465, f);
  if (o <= 0.01) return null;
  return <div style={{
    position: "absolute", inset: 0, opacity: o, pointerEvents: "none",
    background: "radial-gradient(ellipse at 68% 40%, #ffe9a8 0%, #ffb45e 55%, transparent 78%)",
  }} />;
};

const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  if (f < CARD_F) return null;
  const dark = 0.52 * sstep(CARD_F, CARD_F + 38, f);
  const tin = sstep(CARD_F + 10, CARD_F + 44, f);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, backgroundColor: `rgba(12,18,26,${dark})` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 700, textAlign: "center", opacity: tin }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 88, color: "#ffffff", textShadow: outline, letterSpacing: 1 }}>PINTU IJABAH</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 88, color: "#ffd94d", textShadow: outline, letterSpacing: 1, marginTop: 6 }}>PALING DEKAT</div>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 33, color: "#f3e9d2", textShadow: "0 2px 10px rgba(0,0,0,0.7)", marginTop: 54, lineHeight: 1.5 }}>
          Sumber: Qut al-Qulub — Abu Thalib al-Makki,<br />Juz 2, halaman 324
        </div>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 33, color: "#f3e9d2", textShadow: "0 2px 10px rgba(0,0,0,0.7)", marginTop: 10 }}>
          Ayat: QS an-Naml: 62
        </div>
      </div>
    </>
  );
};

export const BisyrDoa: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#a9d2e8" }}>
    <World />
    <HookLine range={HOOK1} top={96}>TIDAK ADA TEPUNG.</HookLine>
    <HookLine range={HOOK2} top={208}>TIDAK ADA ROTI.</HookLine>
    <Captions />
    <WarmWash />
    <EndCard />
  </AbsoluteFill>
);
