import * as THREE from "three";
import { LionRefs } from "./world";
import {
  sstep, lerp, keyLerp, lineAt, mouthVal, applyBlink, pulseSparkles,
  driftClouds, swayFlowers,
} from "../../shared/kit";
import timing from "./timing.json";

const LINES = timing.lines;
const MOUTH = timing.mouth as unknown as Record<string, number[]>;

// Scene boundaries (frames, timing ASLI dari audio Ep9 —
// 59 giliran, 7511 karakter, total 17379 frame; durasi total 579,276 dtk):
//  s1_padang   12–3513    (seg 0–10)  padang tenang, bayangan besar melintas
//  s2_panik    3538–7277  (seg 11–23) panik, tiga rencana berbeda
//  s3_argumen  7303–11097 (seg 24–32) adu argumen dua sisi + rencana gabungan
//  s4_jalan    11123–14212 (seg 33–44) perjalanan memindahkan kelompok
//  s5_gua      14238–17318 (seg 45–58) gua kering + hujan deras + langit terang
//  tail sampai 17378 (TOTAL_FRAMES - 1)

export const TOTAL_FRAMES = timing.frames;

// ---- keyframes (x, y, z, ry) — ry 0 = menghadap +x (kanan), π = menghadap −x,
// ry −π/2 = menghadap kamera. Jalur z terpisah per tokoh (pelajaran Ep7/Ep8):
// Singa z +0,9 (PALING DEPAN), Kanguru z +0,2, Beruang z −0,6 (belakang, paling besar).
const LION_KEYS = [
  { f: 0, x: -6.4, y: 0, z: 0.9, ry: 0 },   // di padang, menghadap kanan
  { f: 505, x: -6.1, y: 0, z: 0.9, ry: 0 }, // mengaum memanggil kawanan (line 1)
  { f: 1865, x: -5.9, y: 0, z: 0.9, ry: 0 },
  { f: 3513, x: -5.6, y: 0, z: 0.9, ry: 0 },
  { f: 4538, x: -5.0, y: 0, z: 0.9, ry: 0 },  // panik, mondar-mandir kecil (s2)
  { f: 5921, x: -4.0, y: 0, z: 0.9, ry: 0 },
  { f: 7277, x: -3.0, y: 0, z: 0.9, ry: 0 },
  { f: 8226, x: -1.6, y: 0, z: 0.9, ry: 0 }, // berargumen, hadap Kanguru (s3)
  { f: 9929, x: -1.2, y: 0, z: 0.9, ry: 0 },
  { f: 11097, x: -0.4, y: 0, z: 0.9, ry: 0 },
  { f: 11724, x: 1.2, y: 0, z: 0.9, ry: 0 },  // mengaum dari belakang barisan (s4)
  { f: 12755, x: 2.8, y: 0, z: 0.9, ry: 0 },
  { f: 13786, x: 4.4, y: 0, z: 0.9, ry: 0 },
  { f: 14212, x: 5.4, y: 0, z: 0.9, ry: 0 },
  { f: 14642, x: 6.4, y: 0, z: 0.6, ry: 0 },  // tiba di mulut gua (s5)
  { f: 15362, x: 7.0, y: 0, z: 0.4, ry: -Math.PI / 2 }, // di gua, hadap kamera
  { f: 17378, x: 7.0, y: 0, z: 0.4, ry: -Math.PI / 2 },
];

const ROO_KEYS = [
  { f: 0, x: -3.7, y: 0, z: 0.2, ry: 0 },   // di padang, anak di kantong
  { f: 1554, x: -3.6, y: 0, z: 0.2, ry: 0 },
  { f: 3513, x: -3.3, y: 0, z: 0.2, ry: 0 },
  { f: 4538, x: -2.7, y: 0, z: 0.2, ry: 0 },  // panik, melompat-lompat kecil (s2)
  { f: 5921, x: -1.6, y: 0, z: 0.2, ry: 0 },
  { f: 7277, x: -0.6, y: 0, z: 0.2, ry: 0 },
  { f: 8226, x: 0.6, y: 0, z: 0.2, ry: Math.PI }, // berargumen, hadap Singa (s3)
  { f: 9929, x: 1.0, y: 0, z: 0.2, ry: Math.PI },
  { f: 11097, x: 1.6, y: 0, z: 0.2, ry: 0 },
  { f: 11724, x: 3.2, y: 0, z: 0.2, ry: 0 },  // melompat jauh memimpin jalan (s4)
  { f: 12755, x: 4.8, y: 0, z: 0.2, ry: 0 },
  { f: 13786, x: 6.2, y: 0, z: 0.2, ry: 0 },
  { f: 14212, x: 7.2, y: 0, z: 0.2, ry: 0 },
  { f: 14642, x: 8.4, y: 0, z: 0.0, ry: 0 },  // tiba di mulut gua (s5)
  { f: 15362, x: 8.8, y: 0, z: -0.1, ry: -Math.PI / 2 }, // di gua, hadap kamera
  { f: 17378, x: 8.8, y: 0, z: -0.1, ry: -Math.PI / 2 },
];

const BEAR_KEYS = [
  { f: 0, x: -0.9, y: 0, z: -0.6, ry: 0 },  // di padang, mengendus udara
  { f: 1865, x: -0.7, y: 0, z: -0.6, ry: 0 },
  { f: 3513, x: -0.4, y: 0, z: -0.6, ry: 0 },
  { f: 4538, x: 0.2, y: 0, z: -0.6, ry: 0 }, // panik, berjalan berat (s2)
  { f: 5921, x: 1.0, y: 0, z: -0.6, ry: 0 },
  { f: 7277, x: 1.8, y: 0, z: -0.6, ry: 0 },
  { f: 8226, x: 2.4, y: 0, z: -0.6, ry: 0 },  // mengendus arah gua (s3)
  { f: 9929, x: 2.8, y: 0, z: -0.6, ry: 0 },
  { f: 11097, x: 3.4, y: 0, z: -0.6, ry: 0 },
  { f: 11724, x: 5.0, y: 0, z: -0.6, ry: 0 }, // berjalan mantap memimpin ke gua (s4)
  { f: 12755, x: 6.6, y: 0, z: -0.6, ry: 0 },
  { f: 13786, x: 8.0, y: 0, z: -0.6, ry: 0 },
  { f: 14212, x: 8.8, y: 0, z: -0.6, ry: 0 },
  { f: 14642, x: 9.8, y: 0, z: -0.6, ry: 0 }, // tiba di mulut gua (s5)
  { f: 15362, x: 10.0, y: 0, z: -0.6, ry: -Math.PI / 2 }, // di gua, hadap kamera
  { f: 17378, x: 10.0, y: 0, z: -0.6, ry: -Math.PI / 2 },
];

/** Landscape fit: visible width at distance z (fov 42, 16:9) ≈ z * 1.3647. */
function fitZLand(spread: number, margin = 1.2, zMin = 8.0, zMax = 14): number {
  return Math.max(zMin, Math.min(zMax, (spread + margin) / 1.3647));
}

/** Kecepatan gerak (untuk bob lari/lompat): |Δx| per 48 frame. */
function speedAt(keys: { f: number; x: number }[], f: number): number {
  const a = keyLerp(keys, Math.max(0, f - 24));
  const b = keyLerp(keys, f + 24);
  return Math.abs(b.x - a.x) / 48;
}

export function poseFrame(frame: number, refs: LionRefs, camera: THREE.PerspectiveCamera) {
  const f = frame;
  const line = lineAt(LINES, f);
  const lionM = mouthVal(MOUTH, "lion", f);
  const rooM = mouthVal(MOUTH, "kangaroo", f);
  const bearM = mouthVal(MOUTH, "bear", f);
  // pemetaan segmen -> speaker ASLI dari segments.json Ep9
  // (N narator, S=Saka singa, K=Kira kanguru, B=Bara beruang):
  const SEG_SP = "NSNKNBNSKNNSKBNKSBNKSBKSNBKBSNKBSNKBSNKBSNKBSNKBSNKBSNKBSNN";
  const curSp = line >= 0 ? SEG_SP[line] : "";
  const roarF0 = line >= 0 ? LINES[line].f0 : 0;

  // ---- lion (Saka) ----------------------------------------------------------
  const li = keyLerp(LION_KEYS, f);
  const liSpeed = speedAt(LION_KEYS, f);
  // AUMAN: giliran 1 "Dengar aumanku!" (f 505–751) + giliran 36 s4 (f 10911–11097)
  const roaring = line === 1 || line === 36 ? 1 : 0;
  const lionExcited = roaring || f >= 14642 ? 1 : 0;
  const panic = f >= 3538 && f <= 7277 ? 1 : 0;
  const runBob = Math.min(1, liSpeed * 6) * Math.abs(Math.sin(f * 0.3)) * 0.09;
  const panicBob = panic * Math.abs(Math.sin(f * 0.45)) * 0.06;
  refs.lion.position.set(li.x, li.y + runBob + panicBob, li.z);
  refs.lion.rotation.y = li.ry;
  // antisipasi squash sebelum mengaum (f ~445), stretch saat berlari
  const antic = sstep(445, 505, f) * (1 - sstep(505, 550, f));
  refs.lionBodyG.scale.set(
    1 + 0.06 * Math.min(1, liSpeed * 6) - 0.12 * antic,
    1 - 0.04 * Math.min(1, liSpeed * 6) + 0.1 * antic + 0.02 * Math.sin(f * 0.09),
    1,
  );
  refs.lionBodyG.position.y = 0.58 + Math.sin(f * 0.09) * 0.02;
  refs.lionBodyG.rotation.z = -0.04 * Math.min(1, liSpeed * 6);
  // ekor: follow-through — berayun menyusul gerak badan, tegak saat mengaum
  refs.lionTailG.rotation.y = Math.sin(f * 0.09 - 1.0) * 0.22;
  refs.lionTailG.rotation.z = 0.15 * lionExcited + Math.sin(f * 0.07 - 0.5) * 0.1;
  // telinga + surai: follow-through menyusul gerak kepala
  refs.lionEarL.rotation.z = Math.sin(f * 0.11 - 0.6) * 0.08;
  refs.lionEarR.rotation.z = -Math.sin(f * 0.11 - 1.1) * 0.08;
  refs.lionManeG.rotation.z = Math.sin(f * 0.08 - 0.8) * 0.03;
  // AUMAN: rahang membuka LEBAR + kepala mendongak + gelombang suara mengembang
  refs.lionJawG.rotation.z = -(0.15 * lionM + 0.75 * roaring * (0.6 + 0.4 * Math.sin(f * 0.25)));
  refs.lionRoarG.visible = roaring === 1;
  if (roaring === 1) {
    refs.lionRoarG.children.forEach((ring, i) => {
      const ph = (((f - roarF0) * 0.06 + i * 0.33) % 1 + 1) % 1;
      ring.scale.setScalar(0.7 + ph * 1.6);
      (ring as THREE.Mesh).position.x = ph * 0.9;
    });
  }
  refs.lionHeadG.rotation.z = Math.sin(f * 0.5) * 0.05 * lionM + 0.22 * roaring
    + (curSp !== "" && curSp !== "S" ? Math.sin(f * 0.06) * 0.04 : 0);
  refs.lionHeadG.rotation.y = Math.sin(f * 0.06) * 0.04;
  applyBlink(refs.lionEyeL, refs.lionEyeR, f, 33, 130);

  // ---- kangaroo (Kira) ------------------------------------------------------
  const ro = keyLerp(ROO_KEYS, f);
  const roSpeed = speedAt(ROO_KEYS, f);
  const rooExcited = (f >= 11123 && f <= 14212) || f >= 14642 ? 1 : 0; // melompat s4 + penutup
  // LOMPATAN: hop besar saat bergerak cepat (s4), hop kecil saat panik (s2)
  const hopAmp = f >= 11123 && f <= 14212 ? 0.34 : panic ? 0.14 : 0.05;
  const hop = Math.abs(Math.sin(f * 0.28)) * hopAmp * Math.min(1, 0.3 + roSpeed * 8);
  refs.roo.position.set(ro.x, ro.y + hop, ro.z);
  refs.roo.rotation.y = ro.ry;
  // squash saat mendarat, stretch saat melompat
  const hopPhase = Math.sin(f * 0.28);
  refs.rooBodyG.scale.set(1 - 0.08 * Math.max(0, -hopPhase) + 0.06 * Math.max(0, hopPhase), 1 + 0.08 * Math.max(0, hopPhase) - 0.06 * Math.max(0, -hopPhase), 1);
  refs.rooBodyG.position.y = 0.85 + Math.sin(f * 0.1 + 2.0) * 0.02;
  refs.rooBodyG.rotation.z = -0.05 * Math.min(1, roSpeed * 6) + 0.03 * Math.sin(f * 0.08);
  // telinga PANJANG: follow-through — berayun tertinggal dari lompatan
  refs.rooEarL.rotation.z = Math.sin(f * 0.1 - 1.3) * 0.16 + 0.2 * hopPhase * 0.3;
  refs.rooEarR.rotation.z = -Math.sin(f * 0.1 - 0.7) * 0.16 - 0.2 * hopPhase * 0.3;
  // ekor penyeimbang: follow-through menyusul lompatan
  refs.rooTailG.rotation.y = Math.sin(f * 0.09 - 1.1) * 0.14;
  refs.rooTailG.rotation.z = -0.12 * Math.max(0, hopPhase) + Math.sin(f * 0.07 - 0.4) * 0.06;
  // anak kecil di kantong: mengintip naik-turun + menoleh (selalu terlihat)
  refs.rooJoeyG.position.y = -0.08 + Math.abs(Math.sin(f * 0.18 + 1)) * 0.06 + hop * 0.4;
  refs.rooJoeyG.rotation.y = Math.sin(f * 0.05 + 1) * 0.4;
  refs.rooJawG.rotation.z = -rooM * 0.5;
  refs.rooHeadG.rotation.z = Math.sin(f * 0.5) * 0.05 * rooM
    + (curSp !== "" && curSp !== "K" ? Math.sin(f * 0.06 + 4) * 0.04 : 0);
  refs.rooHeadG.rotation.y = Math.sin(f * 0.06 + 2) * 0.04;
  applyBlink(refs.rooEyeL, refs.rooEyeR, f, 77, 135);

  // ---- bear (Bara) ----------------------------------------------------------
  const be = keyLerp(BEAR_KEYS, f);
  const beSpeed = speedAt(BEAR_KEYS, f);
  const sniffing = (f >= 7303 && f <= 11097) || (f >= 0 && f <= 3513) ? 1 : 0; // mengendus s1 + s3
  const bearBob = Math.min(1, beSpeed * 6) * Math.abs(Math.sin(f * 0.28)) * 0.08;
  refs.bear.position.set(be.x, be.y + bearBob, be.z);
  refs.bear.rotation.y = be.ry;
  refs.bearBodyG.rotation.z = 0.03 * Math.sin(f * 0.08) + 0.03 * Math.min(1, beSpeed * 6) * Math.sin(f * 0.28);
  refs.bearBodyG.position.y = 0.72 + Math.sin(f * 0.09 + 1.0) * 0.02 - 0.04 * sniffing;
  refs.bearBodyG.scale.set(1 + 0.04 * Math.min(1, beSpeed * 6), 1, 1);
  // telinga bulat: follow-through menyusul gerak kepala
  refs.bearEarL.rotation.z = Math.sin(f * 0.1 - 1.3) * 0.1;
  refs.bearEarR.rotation.z = -Math.sin(f * 0.1 - 0.7) * 0.1;
  // ekor kecil: follow-through
  refs.bearTailG.rotation.y = Math.sin(f * 0.09 - 0.5) * 0.15;
  refs.bearJawG.rotation.z = -bearM * 0.5;
  // MENGENDUS: kepala menunduk + menoleh kiri-kanan berirama + hidung naik-turun
  refs.bearHeadG.rotation.z = Math.sin(f * 0.5) * 0.05 * bearM
    - 0.2 * sniffing * (0.7 + 0.3 * Math.sin(f * 0.15))
    + (curSp !== "" && curSp !== "B" ? Math.sin(f * 0.06 + 2) * 0.04 : 0);
  refs.bearHeadG.rotation.y = Math.sin(f * 0.06 + 1) * 0.04 + 0.25 * sniffing * Math.sin(f * 0.22);
  applyBlink(refs.bearEyeL, refs.bearEyeR, f, 60, 140);

  // ---- environment ----------------------------------------------------------
  swayFlowers(refs.flowers, f, 0.06);
  driftClouds(refs.clouds, f, 0.0022);
  // awan badai: merayap masuk dari kanan selama s3–s5
  const stormIn = sstep(7303, 13271, f);
  refs.stormClouds.forEach((c, i) => {
    c.position.x = (c.userData.baseX as number) - stormIn * (10 + i * 2) + Math.sin(f * 0.004 + i * 1.7) * 0.7;
  });
  // BAYANGAN BESAR: melintasi padang s1–s2 (awan gelap + bayangan tanahnya)
  const shadowT = sstep(414, 6844, f);
  const shadowX = lerp(-14, 16, shadowT);
  refs.shadowCloud.position.x = shadowX;
  refs.shadowCloud.position.y = 9 - shadowT * 1.5;
  refs.shadowG.position.x = shadowX;
  refs.shadowG.position.z = -1;
  refs.shadowG.visible = f < 7303;
  refs.shadowCloud.visible = f < 7303;
  // burung panik: terbang melintas hanya di s2
  const birdsOn = f >= 3538 && f <= 7277;
  [refs.bird1, refs.bird2, refs.bird3].forEach((b, i) => {
    b.visible = birdsOn;
    if (birdsOn) {
      const t = (f - 3538) / 3739;
      b.position.set(-12 + t * 26, 5.0 + i * 0.6 + Math.sin(f * 0.05 + i * 2) * 0.4, -2 - i * 0.7);
      b.rotation.z = Math.sin(f * 0.5 + i) * 0.3;
      b.rotation.y = 0;
    }
  });
  // HUJAN: mulai gerimis giliran 22 (f 6824), deras di s5, reda sesudah giliran 55
  // (f 16144, "langit sudah terang") — hujan berhenti ~f 17200
  const rainMat = (refs.rainG.children[0] as THREE.Mesh).material as THREE.MeshBasicMaterial;
  let rainOp = 0;
  if (f >= 6824 && f < 14238) rainOp = 0.3;
  else if (f >= 14238 && f < 16144) rainOp = 0.6;
  else if (f >= 16144 && f < 17200) rainOp = 0.6 * (1 - (f - 16144) / 1056);
  refs.rainG.visible = rainOp > 0.01;
  rainMat.opacity = rainOp;
  if (refs.rainG.visible) {
    refs.rainG.children.forEach((c) => {
      const ph = (c as THREE.Mesh).userData.phase as number;
      const baseY = (c as THREE.Mesh).userData.baseY as number;
      const y = 6 - (((f * 0.32 + ph * 2.1 + baseY) % 6) + 6) % 6;
      c.position.y = y;
    });
  }
  // gua: cahaya hangat + kilau aktif sesudah ketiganya berkumpul (f >= 14642)
  refs.caveGlow.visible = f >= 14642;
  if (f >= 14642) {
    const s = 1 + 0.15 * Math.sin(f * 0.1);
    refs.caveGlow.scale.setScalar(s);
  }
  pulseSparkles(refs.sparkles, f, f >= 14642);

  // matahari: meredup menjelang badai (s3–s5), terang lagi sesudah giliran 55
  let dim = sstep(7303, 15002, f);
  dim *= 1 - sstep(16144, 17378, f) * 0.9;
  (refs.sunMesh.material as THREE.MeshBasicMaterial).color.setHex(0xffd94d).lerp(new THREE.Color("#c9c2b4"), dim);
  refs.sunMesh.scale.setScalar(1 - 0.2 * dim);

  // ---- camera: frame by true extents (landscape) ---------------------------
  let left = Infinity, right = -Infinity;
  const include = (x: number, half: number, on: boolean) => {
    if (!on) return;
    left = Math.min(left, x - half);
    right = Math.max(right, x + half);
  };
  include(li.x, 1.3, true);
  include(ro.x, 1.0, true);
  include(be.x, 1.6, true);
  // s5: mulut gua + bukit batu ikut dibingkai
  if (f >= 14238) { left = Math.min(left, 6.2); right = Math.max(right, 12.2); }
  if (!isFinite(left)) { left = -1; right = 1; }
  const midX = (left + right) / 2;
  // tiga tokoh bersama (s2–s5): margin lebih lega supaya tidak bertumpuk (pelajaran Ep6/Ep8)
  const z = fitZLand(right - left, (f >= 3538) ? 3.0 : 2.2);
  camera.position.set(midX * 0.85, 1.35 + Math.sin(f * 0.015) * 0.05, z);
  camera.lookAt(midX * 0.9, 0.55, 0);
}
