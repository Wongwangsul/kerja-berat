import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildWorld, BunglonRefs } from "./world";
import { poseFrame, LINES, TOTAL_FRAMES } from "./story";
import { Rig } from "../../shared/Rig";
import { sstep, clamp01 } from "../../shared/kit";

export const BUNGLON_FRAMES = TOTAL_FRAMES;

/** Pergeseran hangat di adegan penutup (seg 8). */
function Atmosphere() {
  const frame = useCurrentFrame();
  const scene = useThree((s) => s.scene);
  const { blueBg, warmBg, blueFog, warmFog } = useMemo(() => ({
    blueBg: new THREE.Color("#a8dcf0"), warmBg: new THREE.Color("#f7c98a"),
    blueFog: new THREE.Color("#a8dcf0"), warmFog: new THREE.Color("#f2b879"),
  }), []);
  const w = sstep(LINES[8].f0, LINES[8].f0 + 90, frame);
  const bg = new THREE.Color().lerpColors(blueBg, warmBg, w);
  if (scene.background instanceof THREE.Color) scene.background.copy(bg);
  else scene.background = bg;
  if (scene.fog) (scene.fog as THREE.Fog).color.copy(fogLerp(blueFog, warmFog, w));
  return null;
}
function fogLerp(a: THREE.Color, b: THREE.Color, w: number) {
  return new THREE.Color().lerpColors(a, b, w);
}

const World: React.FC = () => {
  const { width, height } = useVideoConfig();
  const { group, refs } = useMemo(() => {
    const group = new THREE.Group();
    const refs = buildWorld(group as unknown as THREE.Scene);
    return { group, refs };
  }, []);
  return (
    <ThreeCanvas width={width} height={height} shadows="soft" gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 42, near: 0.1, far: 300, position: [0.2, 2.3, 10.2] }}>
      <primitive object={group} />
      <Rig<BunglonRefs>
        refs={refs}
        pose={poseFrame}
        lights={{
          fogColor: "#a8dcf0", fogNear: 30, fogFar: 95,
          hemiSky: "#eaf7ff", hemiGround: "#4a7a3a", hemiInt: 1.05,
          sunColor: "#fff3d6", sunInt: 1.5, sunPos: [-7, 16, 10],
          fillColor: "#bfe3ff", fillInt: 0.45,
          shadowBounds: [-16, 16, 14, -8],
        }}
      />
      <Atmosphere />
    </ThreeCanvas>
  );
};

// ------------------------------------------------------------ overlay teks
const chipBase: React.CSSProperties = {
  position: "absolute", backgroundColor: "rgba(18,32,18,0.85)", color: "#ffffff",
  fontFamily: "Arial, 'DejaVu Sans', sans-serif", fontWeight: 800,
  borderRadius: 20, padding: "16px 26px", border: "4px solid #ffd94d",
  boxShadow: "0 6px 24px rgba(0,0,0,0.35)", whiteSpace: "nowrap",
};
function useSegP(i: number) {
  const f = useCurrentFrame();
  const l = LINES[i];
  return { f, p: clamp01((f - l.f0) / Math.max(1, l.f1 - l.f0)), in: f >= l.f0 && f <= l.f1 };
}

const SeriesTag: React.FC = () => {
  const { f } = useSegP(1);
  if (f < LINES[1].f0) return null;
  return (
    <div style={{ ...chipBase, left: 36, bottom: 30, fontSize: 27, padding: "10px 18px", border: "3px solid #ffffff", backgroundColor: "rgba(46,110,52,0.88)" }}>
      CARA KERJA TUBUH HEWAN
    </div>
  );
};

const FoldBars: React.FC = () => {
  const { p, in: on } = useSegP(1);
  if (!on || p < 0.45) return null;
  const grow = sstep(0.45, 0.7, p);
  return (
    <div style={{ position: "absolute", left: "50%", bottom: 44, transform: "translateX(-50%)", backgroundColor: "rgba(18,32,18,0.82)", borderRadius: 22, padding: "22px 30px", border: "3px solid rgba(255,255,255,0.65)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 12 }}>
        <div style={{ width: 90, color: "#fff", fontFamily: "Arial, sans-serif", fontWeight: 700, fontSize: 26 }}>Tubuh</div>
        <div style={{ width: 300, height: 30, backgroundColor: "#7fb8dd", borderRadius: 8 }} />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ width: 90, color: "#fff", fontFamily: "Arial, sans-serif", fontWeight: 700, fontSize: 26 }}>Lidah</div>
        <div style={{ width: 300 * 1.5 * grow, height: 30, backgroundColor: "#f07f9d", borderRadius: 8 }} />
        <div style={{ color: "#ffd94d", fontFamily: "Arial, sans-serif", fontWeight: 800, fontSize: 30 }}>1,5×</div>
      </div>
    </div>
  );
};

const MuscleChip: React.FC = () => {
  const { p, in: on } = useSegP(2);
  if (!on || p < 0.3 || p > 0.92) return null;
  return (
    <div style={{ ...chipBase, left: "50%", top: 54, transform: "translateX(-50%)", fontSize: 44 }}>
      Otot saja? Butuh tenaga <span style={{ color: "#ffd94d" }}>5–10× lipat!</span>
    </div>
  );
};

const DiagLabels: React.FC = () => {
  const { p, in: on } = useSegP(3);
  if (!on) return null;
  // Garis penunjuk digambar sebagai SVG 1920×1080 agar ujungnya tepat di
  // bagian mekanisme (posisi layar terukur dari still QC).
  return (
    <>
      <svg style={{ position: "absolute", inset: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
        {p > 0.12 && <g stroke="#20401e" strokeWidth={6} strokeLinecap="round"><line x1={470} y1={150} x2={1085} y2={478} /><circle cx={1085} cy={478} r={11} fill="#20401e" stroke="none" /></g>}
        {p > 0.3 && <g stroke="#20401e" strokeWidth={6} strokeLinecap="round"><line x1={430} y1={878} x2={795} y2={502} /><circle cx={795} cy={502} r={11} fill="#20401e" stroke="none" /></g>}
        {p > 0.48 && <g stroke="#20401e" strokeWidth={6} strokeLinecap="round"><line x1={1565} y1={152} x2={1505} y2={472} /><circle cx={1505} cy={472} r={11} fill="#20401e" stroke="none" /></g>}
      </svg>
      {p > 0.12 && (
        <div style={{ ...chipBase, left: 120, top: 90, fontSize: 34 }}>Otot akselerator</div>
      )}
      {p > 0.3 && (
        <div style={{ ...chipBase, left: 130, bottom: 110, fontSize: 34 }}>Selubung kolagen = pegas</div>
      )}
      {p > 0.48 && (
        <div style={{ ...chipBase, right: 150, top: 80, fontSize: 34 }}>Tulang lidah</div>
      )}
    </>
  );
};

const SpeedChips: React.FC = () => {
  const { p, in: on } = useSegP(5);
  if (!on) return null;
  return (
    <>
      {p > 0.1 && p < 0.62 && (
        <div style={{ ...chipBase, left: "50%", top: 60, transform: "translateX(-50%)", fontSize: 62, color: "#ffd94d" }}>
          264 × GRAVITASI
        </div>
      )}
      {p >= 0.62 && (
        <div style={{ ...chipBase, left: "50%", top: 60, transform: "translateX(-50%)", fontSize: 54 }}>
          Kecepatan lidah: <span style={{ color: "#ffd94d" }}>±20 km/jam</span>
        </div>
      )}
    </>
  );
};

const MucusChip: React.FC = () => {
  const { p, in: on } = useSegP(6);
  if (!on || p < 0.3) return null;
  return (
    <div style={{ ...chipBase, left: "50%", bottom: 52, transform: "translateX(-50%)", fontSize: 40 }}>
      Lendir ujung lidah: <span style={{ color: "#ffd94d" }}>400× lebih kental</span> dari air liur kita
    </div>
  );
};

const ColdChip: React.FC = () => {
  const { p, in: on } = useSegP(8);
  if (!on || p > 0.5) return null;
  return (
    <div style={{ ...chipBase, right: 40, top: 54, fontSize: 34 }}>
      Udara dingin? Tembakannya <span style={{ color: "#ffd94d" }}>tetap cepat</span>
    </div>
  );
};

const EndCard: React.FC = () => {
  const { p, in: on } = useSegP(8);
  if (!on || p < 0.78) return null;
  const o = sstep(0.78, 0.9, p);
  return (
    <div style={{ position: "absolute", left: "50%", bottom: 120, transform: "translateX(-50%)", textAlign: "center", opacity: o }}>
      <div style={{ fontFamily: "Arial, sans-serif", fontWeight: 900, fontSize: 64, color: "#ffffff", textShadow: "0 4px 18px rgba(0,0,0,0.55)", letterSpacing: 1 }}>
        CARA KERJA TUBUH HEWAN
      </div>
      <div style={{ fontFamily: "Arial, sans-serif", fontWeight: 700, fontSize: 36, color: "#ffd94d", textShadow: "0 3px 12px rgba(0,0,0,0.55)", marginTop: 8 }}>
        Lidah Bunglon — Pegas Hidup
      </div>
    </div>
  );
};

const Overlays: React.FC = () => (
  <>
    <SeriesTag />
    <FoldBars />
    <MuscleChip />
    <DiagLabels />
    <SpeedChips />
    <MucusChip />
    <ColdChip />
    <EndCard />
  </>
);

export const BunglonLidah: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#a8dcf0" }}>
    <World />
    <Overlays />
  </AbsoluteFill>
);

/** Komposisi thumbnail 1280×720: bingkai tembakan dibekukan + teks besar. */
export const BunglonThumb: React.FC = () => {
  // Dirender sebagai still pada frame tembakan (lihat render_thumb.mjs);
  // komposisi berdurasi penuh supaya frame itu valid tanpa Freeze.
  return (
    <AbsoluteFill style={{ backgroundColor: "#a8dcf0" }}>
      <World />
      <div style={{
        position: "absolute", left: 44, top: 34, fontFamily: "Arial, 'DejaVu Sans', sans-serif",
        fontWeight: 900, fontSize: 104, lineHeight: 1.02, color: "#ffd94d",
        textShadow: "5px 5px 0 #17301a, -3px -3px 0 #17301a, 3px -3px 0 #17301a, -3px 3px 0 #17301a, 0 10px 28px rgba(0,0,0,0.45)",
        letterSpacing: 1,
      }}>
        LIDAH<br />KATAPEL!
      </div>
      <div style={{
        position: "absolute", right: 40, bottom: 36, backgroundColor: "#d64545", color: "#fff",
        fontFamily: "Arial, sans-serif", fontWeight: 900, fontSize: 52, borderRadius: 16,
        padding: "10px 22px", transform: "rotate(-4deg)", boxShadow: "0 8px 22px rgba(0,0,0,0.4)",
      }}>
        264 G!
      </div>
      <div style={{
        position: "absolute", left: 44, bottom: 36, backgroundColor: "rgba(46,110,52,0.92)", color: "#fff",
        fontFamily: "Arial, sans-serif", fontWeight: 800, fontSize: 30, borderRadius: 12, padding: "8px 16px",
      }}>
        CARA KERJA TUBUH HEWAN
      </div>
    </AbsoluteFill>
  );
};
