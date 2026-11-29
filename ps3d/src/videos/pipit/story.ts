import * as THREE from "three";
import { PipitRefs } from "./world";
import {
  sstep, lerp, clamp01, keyLerp, lineAt, mouthVal, applyBlink,
  driftClouds, pulseSparkles, frameExtent,
} from "../../shared/kit";
import timing from "./timing.json";

const LINES = timing.lines;
const MOUTH = timing.mouth as unknown as Record<string, number[]>;
const L = (i: number) => LINES[i];
const END = timing.frames;

// Beats (giliran bicara, dari timing.json):
//  0  establishing: ranting pagi, Pipit mematuk biji bangga; Capung
//     melayang di atas mengintai
//  1  Capung terbang mengintai dari atas; Pipit melompat ranting ke
//     ranting memungut biji
//  2  Pipit melompat besar — ranting bergoyang — biji jatuh berserakan;
//     Pipit menunduk lesu
//  3  Pipit diam menunduk; Capung mendekat, mengepak pelan memberi isyarat
//  4  Pipit menengadah ke arah Capung; matahari sore mulai rendah
//  5  Capung menahan ranting, Pipit melompat tenang memungut biji —
//     keranjang penuh; kilau penutup, keduanya berdampingan

// ATURAN KERAS (pelajaran 25–26 Nov): arah hadap SELALU searah gerak —
// setiap perubahan arah PUTAR DI TEMPAT dulu, baru bergerak; target interaksi
// dijangkau KEPALA, bukan badan yang menembus; tokoh yang berbicara menghadap
// kamera/penonton (ry -π/4 = 3/4 ke kamera), tidak pernah membelakangi kamera;
// putaran 180° lewat sisi kamera (ry lewat -π/2). Pipit & Capung menghadap
// +x pada ry=0; ry=-π = menghadap -x.

const BRANCH_Y = 2.6;
const PERCH_Y = 3.04; // kaki pipit menapak di atas ranting (puncak ranting 2.72)

// Pipit: kiri → melompat ke kanan memungut biji → lompat besar (line 2)
// → lesu → melompat tenang ke keranjang (line 5).
const PIPIT_KEYS = [
  { f: 0, x: -1.8, ry: -Math.PI / 4 },
  { f: L(1).f0, x: -1.8, ry: -Math.PI / 4 },
  { f: L(1).f0 + 40, x: -1.2, ry: 0 },
  { f: L(1).f0 + 80, x: -0.4, ry: 0 },
  { f: L(1).f0 + 120, x: 0.5, ry: 0 },
  { f: L(1).f0 + 160, x: 1.4, ry: 0 },
  { f: L(2).f0, x: 1.4, ry: 0 },
  { f: L(2).f0 + 55, x: 2.0, ry: 0 },      // lompat besar
  { f: L(2).f1, x: 2.0, ry: -Math.PI / 4 }, // putar di tempat → lesu ke kamera
  { f: L(5).f0, x: 2.0, ry: -Math.PI / 4 },
  { f: L(5).f0 + 55, x: 2.4, ry: 0 },       // melompat tenang ke keranjang
  { f: L(5).f0 + 110, x: 2.45, ry: -Math.PI / 4 }, // putar → bangga ke kamera
  { f: END, x: 2.45, ry: -Math.PI / 4 },
];
// Capung: melayang di atas → mengintai berputar → mendekat → menahan
// ranting (line 5) → naik berdampingan dengan Pipit di penutup.
const DRAG_KEYS = [
  { f: 0, x: 1.6, y: 4.4, z: 0.3, ry: -Math.PI / 4 },
  { f: L(1).f0, x: 1.6, y: 4.4, z: 0.3, ry: -Math.PI / 4 },
  { f: L(1).f0 + 60, x: 2.6, y: 4.9, z: -0.3, ry: 0 },   // mengintai ke kanan
  { f: L(1).f0 + 120, x: 0.2, y: 4.7, z: 0.5, ry: -Math.PI }, // putar lewat sisi kamera → hadap kiri
  { f: L(1).f1, x: -0.8, y: 4.5, z: 0.4, ry: -Math.PI },
  { f: L(2).f1, x: 0.6, y: 4.3, z: 0.2, ry: -Math.PI / 4 }, // putar kembali → 3/4 kamera
  { f: L(3).f1, x: 1.3, y: 3.9, z: 0.4, ry: -Math.PI / 4 }, // mendekat memberi isyarat
  { f: L(4).f1, x: 1.1, y: 3.8, z: 0.3, ry: -Math.PI / 4 },
  { f: L(5).f0 + 40, x: 1.2, y: 3.2, z: 0.2, ry: -Math.PI / 4 }, // turun menahan ranting
  { f: L(5).f0 + 150, x: 1.2, y: 3.2, z: 0.2, ry: -Math.PI / 4 }, // menahan
  { f: L(5).f1 - 30, x: 1.55, y: 3.75, z: 0.3, ry: -Math.PI / 4 }, // naik berdampingan
  { f: END, x: 1.55, y: 3.75, z: 0.3, ry: -Math.PI / 4 },
];

function jumpY(f: number, w0: number, w1: number, h: number): number {
  if (f < w0 || f > w1) return 0;
  const u = (f - w0) / (w1 - w0);
  return h * 4 * u * (1 - u);
}

const SUN_MORNING = new THREE.Color("#ffd94d");
const SUN_LATE = new THREE.Color("#ffb84d");

export function poseFrame(frame: number, refs: PipitRefs, camera: THREE.PerspectiveCamera) {
  const f = frame;
  const line = lineAt(LINES, f);
  const pipM = mouthVal(MOUTH, "sparrow", f);
  const dragM = mouthVal(MOUTH, "dragonfly", f);

  // ---- fase gerak ----------------------------------------------------------
  const peck0 = sstep(L(0).f0 + 10, L(0).f0 + 40, f) * (1 - sstep(L(0).f1 - 30, L(0).f1, f));
  const hopL1 = sstep(L(1).f0, L(1).f0 + 30, f) * (1 - sstep(L(1).f1 - 20, L(1).f1, f));
  const sway = sstep(L(2).f0 + 15, L(2).f0 + 45, f) * (1 - sstep(L(2).f1 - 10, L(2).f1 + 40, f));
  const droop = sstep(L(3).f0 + 10, L(3).f0 + 50, f) * (1 - sstep(L(3).f1 - 40, L(3).f1, f));
  const lookUp = sstep(L(4).f0 + 10, L(4).f0 + 45, f) * (1 - sstep(L(5).f0, L(5).f0 + 20, f));
  const reassure = sstep(L(3).f0 + 10, L(3).f0 + 45, f) * (1 - sstep(L(3).f1 - 30, L(3).f1, f));
  const hold = sstep(L(5).f0 + 20, L(5).f0 + 60, f) * (1 - sstep(L(5).f0 + 150, L(5).f0 + 180, f));
  const collect = sstep(L(5).f0 + 40, L(5).f0 + 80, f);
  const sunLow = sstep(L(4).f0, L(4).f1, f);

  // ---- pipit ---------------------------------------------------------------
  const pip = keyLerp(PIPIT_KEYS, f);
  // lompatan: 4 lompatan kecil (line 1), 1 lompatan besar (line 2),
  // 2 lompatan tenang (line 5)
  const hopY =
    jumpY(f, L(1).f0 + 10, L(1).f0 + 40, 0.32)
    + jumpY(f, L(1).f0 + 50, L(1).f0 + 80, 0.32)
    + jumpY(f, L(1).f0 + 90, L(1).f0 + 120, 0.32)
    + jumpY(f, L(1).f0 + 130, L(1).f0 + 160, 0.32)
    + jumpY(f, L(2).f0 + 15, L(2).f0 + 55, 0.55)
    + jumpY(f, L(5).f0 + 20, L(5).f0 + 55, 0.22)
    + jumpY(f, L(5).f0 + 75, L(5).f0 + 110, 0.22);
  const hopping = hopY > 0.02;
  // ranting bergoyang ikut menggoyang pipit (sinkron dengan branchG)
  const swayBob = Math.sin(f * 0.45) * 0.07 * sway;
  refs.pipit.position.set(pip.x, PERCH_Y + hopY + swayBob, 0);
  refs.pipit.rotation.y = pip.ry;
  // badan: antisipasi jongkok sebelum lompat besar, menunduk lesu (line 3),
  // napas halus; squash sebelum lompat, stretch saat di udara
  const crouch = sstep(L(2).f0, L(2).f0 + 15, f) * (1 - sstep(L(2).f0 + 15, L(2).f0 + 30, f));
  const breathe = Math.sin(f * 0.07) * 0.02;
  refs.pipBodyG.scale.set(1 + 0.06 * crouch - 0.04 * hopY, 1 - 0.1 * crouch + 0.08 * hopY - 0.06 * droop, 1);
  refs.pipBodyG.position.y = breathe - 0.05 * droop - 0.04 * crouch;
  refs.pipBodyG.rotation.z = -0.12 * crouch - 0.1 * droop - 0.06 * collect + Math.sin(f * 0.1) * 0.02;
  // sayap: kepak saat melompat, terlipat saat hinggap, terkulai saat lesu,
  // kepak gembira di penutup
  const joyFlap = line === 5 && f >= L(5).f1 - 60
    ? Math.sin((f - (L(5).f1 - 60)) * 0.3) * 0.45 * sstep(L(5).f1 - 60, L(5).f1 - 30, f)
    : 0;
  const flap = hopping ? 0.45 + 0.45 * Math.sin(f * 0.6) : 0.1 + Math.sin(f * 0.06) * 0.03;
  refs.pipWingL.rotation.x = flap + 0.3 * droop + joyFlap;
  refs.pipWingR.rotation.x = -flap - 0.3 * droop - joyFlap;
  // ekor: follow-through — menyusul gerak badan, berkibar saat melompat
  refs.pipTailG.rotation.z = 0.25 * (hopping ? Math.sin(f * 0.5) : 0) + Math.sin(f * 0.12) * 0.08;
  refs.pipTailG.rotation.y = Math.sin(f * 0.1) * 0.15;
  // kaki: menekuk saat melompat, menapak saat hinggap
  refs.pipLegL.rotation.z = 0.5 * (hopping ? 1 : 0);
  refs.pipLegR.rotation.z = 0.5 * (hopping ? 1 : 0);
  // kepala: mematuk bangga (line 0), mengintip biji saat melompat (1),
  // menunduk lesu (3), menengadah ke Capung (4), mematuk tenang (5),
  // angguk saat bicara
  const peckOsc = (0.5 + 0.5 * Math.sin(f * 0.35)) * peck0
    + (0.5 + 0.5 * Math.sin(f * 0.5)) * hopL1 * 0.7
    + (0.5 + 0.5 * Math.sin(f * 0.3)) * collect * 0.8;
  refs.pipHeadG.rotation.z = -0.45 * peckOsc - 0.35 * droop + 0.3 * lookUp
    + Math.sin(f * 0.45) * 0.035 * pipM + Math.sin(f * 0.05) * 0.02;
  refs.pipHeadG.rotation.y = -0.3 * lookUp + Math.sin(f * 0.04) * 0.08;
  refs.pipBeakLowG.rotation.z = -pipM * 0.4;
  applyBlink(refs.pipEyeL, refs.pipEyeR, f, 60, 120);

  // ---- capung --------------------------------------------------------------
  const drag = keyLerp(DRAG_KEYS, f);
  const hoverBob = Math.sin(f * 0.22) * 0.08 + Math.sin(f * 0.09) * 0.04;
  refs.dragonfly.position.set(drag.x, drag.y + hoverBob * (1 - hold), drag.z);
  refs.dragonfly.rotation.y = drag.ry;
  // badan: condong maju saat mengintai, tegak saat menahan ranting
  refs.dragBodyG.rotation.z = -0.1 * sstep(L(1).f0, L(1).f0 + 40, f)
    * (1 - sstep(L(1).f1 - 20, L(1).f1, f)) + 0.05 * hold;
  refs.dragBodyG.rotation.y = Math.sin(f * 0.05) * 0.05;
  refs.dragBodyG.position.y = Math.sin(f * 0.11) * 0.03;
  // sayap: kepak cepat terus (capung tidak pernah diam), lebih cepat saat
  // bicara/memberi isyarat, melambat saat menahan ranting
  const flapSpeed = 0.9 + 0.5 * dragM + 0.4 * reassure;
  const flapAmp = (0.35 + 0.25 * dragM + 0.2 * reassure) * (1 - 0.55 * hold);
  const flapD = flapAmp * Math.sin(f * flapSpeed);
  refs.dragWingFL.rotation.x = 0.1 + flapD;
  refs.dragWingFR.rotation.x = -0.1 - flapD;
  refs.dragWingBL.rotation.x = 0.1 + flapAmp * Math.sin(f * flapSpeed + 0.9);
  refs.dragWingBR.rotation.x = -0.1 - flapAmp * Math.sin(f * flapSpeed + 0.9);
  // kaki: terjuntai saat terbang, terentang ke bawah menahan ranting (line 5)
  refs.dragLegL.rotation.x = 0.3 * hold;
  refs.dragLegR.rotation.x = 0.3 * hold;
  refs.dragLegL.rotation.z = 0.2 * hold;
  refs.dragLegR.rotation.z = -0.2 * hold;
  // kepala: angguk saat bicara, menunduk memberi isyarat tenang (line 3)
  refs.dragHeadG.rotation.z = -0.12 * reassure - 0.08 * hold
    + Math.sin(f * 0.45) * 0.05 * dragM + Math.sin(f * 0.05) * 0.02;
  refs.dragHeadG.rotation.y = Math.sin(f * 0.04 + 2.0) * 0.08;
  applyBlink(refs.dragEyeL, refs.dragEyeR, f, 95, 130);

  // ---- ranting + dedaunan --------------------------------------------------
  // ranting bergoyang keras saat Pipit melompat (line 2), lalu mereda;
  // lentur pelan sepanjang video (ranting hidup, bukan gambar tempel)
  const swayRot = 0.07 * sway * Math.sin(f * 0.45) + Math.sin(f * 0.03) * 0.008;
  refs.branchG.rotation.z = swayRot;
  refs.leaves.forEach((lg) => {
    const ph = lg.userData.phase as number;
    lg.rotation.z = Math.sin(f * 0.04 + ph) * 0.07 + 0.18 * sway * Math.sin(f * 0.45 + ph);
  });

  // ---- biji ----------------------------------------------------------------
  // biji di ranting: utuh sampai lompatan besar, lalu hilang (jatuh)
  refs.seedsBranch.visible = f < L(2).f0 + 25;
  // biji jatuh: mulai setelah lompatan besar, jatuh ke tanah depan
  const fallStart = L(2).f0 + 20;
  refs.seedsFall.visible = f >= fallStart;
  const collectShrink = 1 - sstep(L(5).f0 + 80, L(5).f1 - 40, f);
  refs.seedsFallDrops.forEach((d) => {
    const delay = (d.userData.delay as number) * 30;
    const t = clamp01((f - (fallStart + delay)) / 45);
    const bx = d.userData.bx as number;
    const bz = d.userData.bz as number;
    const gx = d.userData.gx as number;
    const gz = d.userData.gz as number;
    d.position.set(
      lerp(bx, gx, t),
      lerp(2.75, 0.14, t * t),
      lerp(bz, gz, t),
    );
    d.rotation.z = (d.userData.spin as number) * t;
    d.scale.setScalar(Math.max(0.01, collectShrink));
  });
  // keranjang: terisi sepanjang line 5 (biji terkumpul)
  const fill = sstep(L(5).f0 + 60, L(5).f1 - 30, f);
  refs.basketSeeds.scale.setScalar(Math.max(0.01, fill));

  // ---- matahari sore (line 4): turun + menghangat --------------------------
  refs.sun.position.set(
    lerp(-13.5, -11.5, sunLow),
    lerp(7.5, 5.6, sunLow),
    -22,
  );
  (refs.sun.material as THREE.MeshBasicMaterial).color.copy(SUN_MORNING).lerp(SUN_LATE, sunLow);

  // ---- lingkungan ----------------------------------------------------------
  driftClouds(refs.clouds, f, 0.0008);
  refs.bushes.forEach((b, i) => {
    b.rotation.z = Math.sin(f * 0.03 + i * 1.3) * 0.02;
  });
  refs.flowers.forEach((fl, i) => {
    fl.rotation.z = Math.sin(f * 0.03 + i * 0.7) * 0.06;
  });
  pulseSparkles(refs.sparkles, f, line === 5 && f >= L(5).f1 - 80);

  // ---- kamera: bingkai dari rentang sebenarnya ------------------------------
  const pipL = pip.x - 0.9, pipR = pip.x + 0.9;
  const dragL = drag.x - 1.2, dragR = drag.x + 1.2;
  const left = Math.min(pipL, dragL, 1.9);
  const right = Math.max(pipR, dragR, 4.0); // keranjang di kanan selalu terbaca
  const { mid: midX, z } = frameExtent(left, right, 1.0, 11, 19);
  // puncak bingkai: capung di atas; bawah bingkai: tanah (biji jatuh, y=0)
  const topY = Math.max(drag.y + hoverBob + 0.7, PERCH_Y + hopY + 0.6, 3.6);
  const midY = (topY - 0.2) / 2;
  camera.position.set(midX * 0.95, midY + 0.35 + Math.sin(f * 0.016) * 0.05, z);
  camera.lookAt(midX * 0.97, midY - 0.3, 0);
}
