import * as THREE from "three";
import { MonyetRefs, BRANCH_Y1, BRANCH_Y2, BRANCH_Y3 } from "./world";
import {
  sstep, lerp, clamp01, keyLerp, lineAt, mouthVal, applyBlink,
  driftClouds, pulseSparkles, frameExtent,
} from "../../shared/kit";
import timing from "./timing.json";

const LINES = timing.lines;
const MOUTH = timing.mouth as unknown as Record<string, number[]>;
const L = (i: number) => LINES[i];
const END = timing.frames;
/** Frame pada fraksi t (0..1) di dalam giliran i — semua kunci gerak
 *  diturunkan dari timing.json, tanpa angka frame yang dikarang. */
const fr = (i: number, t: number) => L(i).f0 + (L(i).f1 - L(i).f0) * t;

// Beats (giliran bicara, dari timing.json):
//  0  Monyet di dahan 1 memamerkan ekor menggenggam dahan; Katak di
//     sampingnya mendengarkan
//  1  Katak melompat menguji dahan 2 (lompatan kecil), Monyet memanjat
//     mengikutinya ke dahan 2
//  2  Monyet memanjat cepat ke dahan 3 — TERGELINCIR di bercak licin
//     dahan 2, merosot kembali; dahan bergoyang
//  3  Katak melompat ke sisi Monyet, menenangkan dengan isyarat;
//     Monyet duduk lesu
//  4  Monyet menengadah ke buah di dahan tertinggi, bertanya khawatir;
//     Katak menunjuk ke atas
//  5  Katak melompat menguji dahan 3 dengan lompatan kecil; Monyet
//     memanjat hati-hati mengikutinya; petik buah bersama — kilau penutup

// ATURAN KERAS (pelajaran 25–26 Nov): arah hadap SELALU searah gerak —
// setiap perubahan arah PUTAR DI TEMPAT dulu, baru bergerak; target interaksi
// dijangkau KEPALA, bukan badan yang menembus; tokoh yang berbicara menghadap
// kamera/penonton (ry -π/4 = 3/4 ke kamera), tidak pernah membelakangi kamera;
// putaran 180° lewat sisi kamera (ry lewat -π/2). Monyet & Katak menghadap
// +x pada ry=0; ry=-π = menghadap -x.

const PERCH_MON = 0.13; // kaki monyet menapak di atas dahan
const PERCH_FROG = 0.12; // kaki katak menapak di atas dahan

// Monyet: dahan 1 → memanjat ke dahan 2 → tergelincir kembali → duduk
// lesu → memanjat hati-hati ke dahan 3 → petik buah.
const MON_KEYS = [
  { f: 0, x: -1.2, y: BRANCH_Y1, ry: -Math.PI / 4 },
  { f: fr(1, 0.5), x: -1.2, y: BRANCH_Y1, ry: -Math.PI / 4 },
  { f: fr(1, 0.95), x: -1.9, y: BRANCH_Y2, ry: -Math.PI / 4 },
  { f: fr(2, 0.15), x: -1.9, y: BRANCH_Y2, ry: 0 },
  { f: fr(2, 0.45), x: -1.5, y: 5.9, ry: 0 },      // memanjat cepat ke atas
  { f: fr(2, 0.62), x: -2.2, y: BRANCH_Y2, ry: -Math.PI / 4 }, // TERGELINCIR, merosot
  { f: fr(5, 0.05), x: -2.2, y: BRANCH_Y2, ry: -Math.PI / 4 },
  { f: fr(5, 0.3), x: -1.5, y: 5.6, ry: 0 },       // memanjat hati-hati (tahap 1)
  { f: fr(5, 0.55), x: -0.9, y: BRANCH_Y3, ry: -Math.PI / 4 },
  { f: fr(5, 0.8), x: 0.05, y: BRANCH_Y3, ry: -Math.PI / 4 }, // di sisi buah
  { f: END, x: 0.05, y: BRANCH_Y3, ry: -Math.PI / 4 },
];
// Katak: dahan 1 → lompat uji ke dahan 2 → menenangkan di sisi Monyet
// → lompat uji ke dahan 3 → berdampingan petik buah.
const FROG_KEYS = [
  { f: 0, x: -2.3, y: BRANCH_Y1, ry: -Math.PI / 4 },
  { f: fr(1, 0.15), x: -2.3, y: BRANCH_Y1, ry: -Math.PI / 4 },
  { f: fr(1, 0.45), x: -2.5, y: BRANCH_Y2, ry: 0 }, // lompat besar ke dahan 2
  { f: fr(1, 0.95), x: -1.5, y: BRANCH_Y2, ry: 0 }, // lompatan uji menyusuri dahan
  { f: fr(2, 1.0), x: -1.5, y: BRANCH_Y2, ry: -Math.PI / 4 },
  { f: fr(3, 0.4), x: -2.85, y: BRANCH_Y2, ry: -Math.PI / 4 }, // ke sisi Monyet
  { f: fr(4, 1.0), x: -2.85, y: BRANCH_Y2, ry: -Math.PI / 4 },
  { f: fr(5, 0.25), x: -1.6, y: BRANCH_Y3, ry: 0 }, // lompat uji ke dahan 3
  { f: fr(5, 0.5), x: -0.95, y: BRANCH_Y3, ry: 0 }, // lompatan uji di dahan 3
  { f: fr(5, 0.85), x: -0.95, y: BRANCH_Y3, ry: -Math.PI / 4 }, // berdampingan
  { f: END, x: -0.95, y: BRANCH_Y3, ry: -Math.PI / 4 },
];
// Kamera mengikuti pendakian: naik dari dahan 1 ke dahan 3.
const CAM_Y_KEYS = [
  { f: 0, y: 3.1 },
  { f: fr(1, 0.5), y: 3.6 },
  { f: fr(2, 0.5), y: 4.4 },
  { f: fr(3, 0.5), y: 4.5 },
  { f: fr(4, 0.5), y: 4.9 },
  { f: fr(5, 0.3), y: 5.8 },
  { f: fr(5, 0.8), y: 6.6 },
  { f: END, y: 6.6 },
];
const CAM_X_KEYS = [
  { f: 0, x: -1.7 },
  { f: fr(2, 0.5), x: -1.9 },
  { f: fr(3, 0.5), x: -2.2 },
  { f: fr(5, 0.3), x: -1.4 },
  { f: fr(5, 0.8), x: -0.45 },
  { f: END, x: -0.45 },
];

function jumpY(f: number, w0: number, w1: number, h: number): number {
  if (f < w0 || f > w1) return 0;
  const u = (f - w0) / (w1 - w0);
  return h * 4 * u * (1 - u);
}

export function poseFrame(frame: number, refs: MonyetRefs, camera: THREE.PerspectiveCamera) {
  const f = frame;
  const line = lineAt(LINES, f);
  const monM = mouthVal(MOUTH, "monkey", f);
  const frogM = mouthVal(MOUTH, "frog", f);

  // ---- fase gerak ----------------------------------------------------------
  const tailGrip = sstep(L(0).f0 + 5, L(0).f0 + 30, f) * (1 - sstep(L(0).f1 - 10, L(0).f1 + 10, f));
  const slip = sstep(fr(2, 0.45), fr(2, 0.55), f) * (1 - sstep(fr(2, 0.62), fr(2, 0.85), f));
  const sway2 = sstep(fr(2, 0.4), fr(2, 0.55), f) * (1 - sstep(fr(2, 0.85), L(3).f0 + 60, f));
  const droop = sstep(L(3).f0 + 10, L(3).f0 + 50, f) * (1 - sstep(L(4).f0 + 20, L(4).f0 + 60, f));
  const lookUp = sstep(L(4).f0 + 10, L(4).f0 + 50, f) * (1 - sstep(L(5).f0, L(5).f0 + 20, f));
  const calm = sstep(L(3).f0 + 15, L(3).f0 + 55, f) * (1 - sstep(L(3).f1 - 20, L(3).f1, f));
  const pointUp = sstep(L(4).f0 + 15, L(4).f0 + 55, f) * (1 - sstep(L(4).f1 - 15, L(4).f1, f));
  const reachFruit = sstep(fr(5, 0.7), fr(5, 0.85), f);
  const happy = sstep(fr(5, 0.85), L(5).f1 - 10, f);
  const testHop3 = sstep(fr(5, 0.25), fr(5, 0.5), f);

  // ---- monyet --------------------------------------------------------------
  const mo = keyLerp(MON_KEYS, f);
  // lompatan memanjat: ke dahan 2 (L1), percobaan ke dahan 3 (L2),
  // dua tahap hati-hati ke dahan 3 (L5)
  const climbY =
    jumpY(f, fr(1, 0.55), fr(1, 0.95), 0.45)
    + jumpY(f, fr(2, 0.15), fr(2, 0.45), 0.55)
    + jumpY(f, fr(5, 0.05), fr(5, 0.3), 0.35)
    + jumpY(f, fr(5, 0.3), fr(5, 0.55), 0.35);
  const climbing = climbY > 0.02;
  // merosot saat tergelincir: badan miring + lengan terentang panik
  const flail = slip * (0.5 + 0.5 * Math.sin(f * 0.9));
  const swayBob2 = Math.sin(f * 0.45) * 0.06 * sway2;
  refs.monkey.position.set(mo.x, mo.y + PERCH_MON + climbY + swayBob2, 0);
  refs.monkey.rotation.y = mo.ry;
  const breatheM = Math.sin(f * 0.11) * 0.02;
  // badan: tegak memanjat, miring saat tergelincir, mengempis lesu (L3),
  // napas halus; squash sebelum lompat, stretch saat di udara
  const crouch = sstep(fr(1, 0.5), fr(1, 0.58), f) * (1 - sstep(fr(1, 0.58), fr(1, 0.66), f))
    + sstep(fr(5, 0.0), fr(5, 0.08), f) * (1 - sstep(fr(5, 0.08), fr(5, 0.16), f));
  refs.monBodyG.scale.set(1 + 0.05 * crouch - 0.03 * climbY, 1 - 0.08 * crouch + 0.07 * climbY - 0.06 * droop, 1);
  refs.monBodyG.position.y = 0.62 - 0.08 * droop - 0.04 * crouch
    + (climbing ? Math.abs(Math.sin(f * 0.3)) * 0.04 : breatheM);
  refs.monBodyG.rotation.z = -0.28 * slip + 0.1 * droop - 0.08 * reachFruit
    + Math.sin(f * 0.1) * 0.02;
  // lengan: menggenggam dahan saat memanjat, terentang panik saat
  // tergelincir, menunjuk buah di penutup
  const grip = sstep(fr(1, 0.5), fr(1, 0.7), f) * (1 - sstep(fr(2, 0.62), fr(2, 0.8), f))
    + sstep(fr(5, 0.05), fr(5, 0.25), f) * (1 - sstep(fr(5, 0.55), fr(5, 0.7), f));
  refs.monArmR.rotation.z = -0.5 * grip + 1.1 * flail + 0.9 * reachFruit
    + Math.sin(f * 0.3) * 0.06 * (climbing ? 1 : 0);
  refs.monArmL.rotation.z = -0.4 * grip + 1.0 * flail + 0.4 * reachFruit
    + Math.sin(f * 0.3 + Math.PI) * 0.06 * (climbing ? 1 : 0);
  refs.monArmR.rotation.x = 0.3 * tailGrip;
  refs.monArmL.rotation.x = 0.3 * tailGrip;
  // kaki: menekuk saat memanjat/melompat, menapak saat hinggap, mencengkeram
  // dahan saat tergelincir
  refs.monLegBL.rotation.z = 0.55 * (climbing ? 1 : 0) + 0.7 * slip + 0.25 * droop;
  refs.monLegBR.rotation.z = 0.55 * (climbing ? 1 : 0) + 0.7 * slip + 0.25 * droop;
  // kepala: bangga memamerkan ekor (0), menengadah memanjat (1–2),
  // menunduk lesu (3), menengadah ke buah (4), menunduk memetik (5),
  // angguk saat bicara
  const nodHappy = happy > 0 ? Math.sin((f - fr(5, 0.85)) * 0.22) * 0.12 * happy : 0;
  refs.monHeadG.rotation.z = 0.14 * tailGrip + 0.22 * (climbing ? 1 : 0)
    - 0.35 * droop + 0.3 * lookUp - 0.25 * reachFruit + 0.12 * happy
    + nodHappy + Math.sin(f * 0.45) * 0.04 * monM + Math.sin(f * 0.05) * 0.02;
  refs.monHeadG.rotation.y = Math.sin(f * 0.04) * 0.08 - 0.2 * lookUp;
  refs.monJawG.rotation.z = -monM * 0.45;
  // ekor: menggenggam dahan di L0 (melengkung ke bawah membelit dahan),
  // follow-through menyusul gerak badan, berkibas saat memanjat
  refs.monTailG.rotation.z = 2.6 * tailGrip
    + (climbing ? Math.sin(f * 0.5) * 0.25 : Math.sin(f * 0.12) * 0.08)
    + 0.5 * slip;
  refs.monTailG.rotation.y = Math.sin(f * 0.1) * 0.15 + 0.3 * slip;
  // telinga: kedut halus + follow-through saat melompat
  refs.monEarL.rotation.z = Math.sin(f * 0.12) * 0.06 + 0.2 * slip;
  refs.monEarR.rotation.z = -Math.sin(f * 0.12 + 1.0) * 0.06 - 0.2 * slip;
  applyBlink(refs.monEyeL, refs.monEyeR, f, 40, 120);

  // ---- katak ----------------------------------------------------------------
  const frg = keyLerp(FROG_KEYS, f);
  // lompatan: besar ke dahan 2 (L1), uji kecil di dahan 2, ke sisi Monyet
  // (L3), besar ke dahan 3 (L5), uji kecil di dahan 3
  const frogHopY =
    jumpY(f, fr(1, 0.15), fr(1, 0.45), 2.0)
    + jumpY(f, fr(1, 0.5), fr(1, 0.68), 0.28)
    + jumpY(f, fr(1, 0.72), fr(1, 0.9), 0.28)
    + jumpY(f, fr(3, 0.1), fr(3, 0.4), 0.35)
    + jumpY(f, fr(5, 0.05), fr(5, 0.25), 2.0)
    + jumpY(f, fr(5, 0.28), fr(5, 0.4), 0.24)
    + jumpY(f, fr(5, 0.42), fr(5, 0.52), 0.24);
  const frogHopping = frogHopY > 0.02;
  const frogIdle = Math.sin(f * 0.16) * 0.03;
  refs.frog.position.set(frg.x, frg.y + PERCH_FROG + frogHopY, 0.15);
  refs.frog.rotation.y = frg.ry;
  const breatheF = Math.sin(f * 0.13) * 0.02;
  // badan: jongkok antisipasi sebelum lompat besar, stretch di udara,
  // napas halus; tidak pernah membeku
  const crouchF = sstep(fr(1, 0.08), fr(1, 0.15), f) * (1 - sstep(fr(1, 0.15), fr(1, 0.22), f))
    + sstep(fr(5, 0.0), fr(5, 0.05), f) * (1 - sstep(fr(5, 0.05), fr(5, 0.12), f));
  refs.frogBodyG.scale.set(1 + 0.08 * crouchF - 0.05 * frogHopY, 1 - 0.12 * crouchF + 0.1 * frogHopY, 1);
  refs.frogBodyG.position.y = 0.28 - 0.05 * crouchF + (frogHopping ? 0 : breatheF + frogIdle);
  refs.frogBodyG.rotation.z = -0.1 * crouchF + 0.06 * frogHopY + Math.sin(f * 0.09) * 0.02;
  // kaki depan: isyarat tenang (L3), menunjuk ke atas (L4), menggapai
  // buah (L5); terlipat saat melompat
  refs.frogLegFL.rotation.z = 0.5 * (frogHopping ? 1 : 0) + 0.9 * calm
    + 1.0 * pointUp + 0.7 * reachFruit;
  refs.frogLegFR.rotation.z = 0.5 * (frogHopping ? 1 : 0) + 0.7 * calm
    + 0.5 * reachFruit + Math.sin(f * 0.2) * 0.08 * calm;
  // kaki belakang: menekuk kuat saat melompat, menapak saat hinggap
  refs.frogLegBL.rotation.z = 0.4 * (frogHopping ? 1 : 0);
  refs.frogLegBR.rotation.z = 0.4 * (frogHopping ? 1 : 0);
  // kepala: angguk saat bicara, menoleh mengikuti Monyet tergelincir,
  // menengadah ke buah (L4), angguk gembira penutup
  const watchSlip = sstep(fr(2, 0.4), fr(2, 0.5), f) * (1 - sstep(fr(2, 0.8), L(3).f0 + 20, f));
  const nodFrog = happy > 0 ? Math.sin((f - fr(5, 0.85)) * 0.24) * 0.12 * happy : 0;
  refs.frogHeadG.rotation.z = 0.2 * lookUp + 0.15 * testHop3 - 0.2 * watchSlip
    + nodFrog + Math.sin(f * 0.45) * 0.05 * frogM + Math.sin(f * 0.05) * 0.02;
  refs.frogHeadG.rotation.y = -0.35 * watchSlip + 0.25 * lookUp + Math.sin(f * 0.04 + 2.0) * 0.08;
  refs.frogJawG.rotation.z = -frogM * 0.4;
  applyBlink(refs.frogEyeL, refs.frogEyeR, f, 90, 130);

  // ---- dahan + dedaunan ------------------------------------------------------
  // dahan 2 bergoyang keras saat Monyet tergelincir, lalu mereda;
  // dahan 1 & 3 lentur pelan sepanjang video (hidup, bukan gambar tempel)
  refs.branch1G.rotation.z = Math.sin(f * 0.03) * 0.008 + 0.02 * sway2 * Math.sin(f * 0.45);
  refs.branch2G.rotation.z = 0.06 * sway2 * Math.sin(f * 0.45) + Math.sin(f * 0.03) * 0.008;
  refs.branch3G.rotation.z = 0.03 * testHop3 * Math.sin(f * 0.5) + Math.sin(f * 0.03 + 1.0) * 0.008;
  refs.leaves.forEach((lg) => {
    const ph = lg.userData.phase as number;
    lg.rotation.z = Math.sin(f * 0.04 + ph) * 0.07 + 0.16 * sway2 * Math.sin(f * 0.45 + ph);
  });
  // bercak licin berkilau saat Monyet menginjaknya
  refs.slipG.scale.setScalar(1 + 0.15 * slip * Math.sin(f * 0.4));

  // ---- buah ------------------------------------------------------------------
  // buah bergoyang halus; satu buah mengecil saat dipetik (L5 akhir)
  refs.fruitG.rotation.z = Math.sin(f * 0.04) * 0.05 + 0.1 * testHop3 * Math.sin(f * 0.5);
  refs.fruitG.position.y = (BRANCH_Y3 - 0.12) + Math.sin(f * 0.05) * 0.03;
  const picked = sstep(fr(5, 0.75), fr(5, 0.9), f);
  refs.fruitOne.scale.setScalar(Math.max(0.01, 1 - picked));
  // buah yang dipetik: muncul di antara kedua tokoh, diangkat tinggi
  refs.fruitPick.visible = f >= fr(5, 0.7);
  if (refs.fruitPick.visible) {
    const t = sstep(fr(5, 0.7), fr(5, 0.9), f);
    refs.fruitPick.position.set(
      lerp(0.35, -0.45, t),
      lerp(6.5, 7.55, t) + Math.sin(f * 0.08) * 0.03 * t,
      lerp(-0.4, 0.35, t),
    );
    refs.fruitPick.rotation.z = Math.sin(f * 0.06) * 0.1;
  }

  // ---- lingkungan ------------------------------------------------------------
  driftClouds(refs.clouds, f, 0.0008);
  refs.bushes.forEach((b, i) => {
    b.rotation.z = Math.sin(f * 0.03 + i * 1.3) * 0.02;
  });
  refs.flowers.forEach((fl, i) => {
    fl.rotation.z = Math.sin(f * 0.03 + i * 0.7) * 0.06;
  });
  pulseSparkles(refs.sparkles, f, line === 5 && f >= fr(5, 0.8));

  // ---- kamera: mengikuti pendakian, bingkai dari rentang sebenarnya ----------
  const camY = keyLerp(CAM_Y_KEYS, f).y;
  const camX = keyLerp(CAM_X_KEYS, f).x;
  const left = Math.min(mo.x - 0.9, frg.x - 0.8, -2.6);
  const right = Math.max(mo.x + 0.9, frg.x + 0.8, 0.9); // buah di kanan selalu terbaca
  const { z } = frameExtent(left, right, 1.0, 11, 14);
  camera.position.set(camX, camY + 0.3 + Math.sin(f * 0.016) * 0.05, z);
  camera.lookAt(camX * 0.98, camY - 0.25, 0);
}
