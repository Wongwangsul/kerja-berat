import * as THREE from "three";
import { GagakRefs } from "./world";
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
//  0  establishing: Gagak terbang dari kiri membawa kancing emas di
//     paruh, bangga; Kupu-kupu melayang di atas mengintai
//  1  Kupu-kupu terbang ringan di atas Gagak, menuntun; Gagak membawa
//     dari bawah — keduanya bergerak ke kanan
//  2  angin bertiup — Gagak goyah, kancing terlepas dan jatuh ke
//     semak berduri; Gagak terkejut
//  3  Gagak hinggap lesu di dahan kiri; Kupu-kupu mendekat menenangkan
//  4  Gagak menengadah ke Kupu-kupu; matahari sore mulai rendah;
//     Gagak lepas landas menuju semak
//  5  Kupu-kupu menuntun dari atas mengikuti kilau; Gagak terbang
//     rendah mengambil kancing, lalu naik ke sarang — berhasil bersama

// ATURAN KERAS (pelajaran 25–26 Nov): arah hadap SELALU searah gerak —
// setiap perubahan arah PUTAR DI TEMPAT dulu, baru bergerak; target interaksi
// dijangkau KEPALA, bukan badan yang menembus; tokoh yang berbicara menghadap
// kamera/penonton (ry -π/4 = 3/4 ke kamera), tidak pernah membelakangi kamera;
// putaran 180° lewat sisi kamera (ry lewat -π/2). Gagak & Kupu-kupu
// menghadap +x pada ry=0; ry=-π = menghadap -x.

const PERCH_Y = 2.48; // kaki gagak menapak di atas dahan (puncak dahan 2.33)
const NEST_Y = 4.57;  // kaki gagak menapak di bibir sarang (4.42)
const BUSH_POS: [number, number, number] = [0.8, 1.15, 0.6];
const NEST_POS: [number, number, number] = [4.2, 4.5, 0.15];

// Gagak: terbang membawa kancing → goyah (line 2) → hinggap lesu (3)
// → lepas landas (4) → terbang rendah ke sarang (5).
const CROW_KEYS = [
  { f: 0, x: -3.8, y: 3.6, ry: -Math.PI / 4 },
  { f: L(1).f0, x: -2.6, y: 3.5, ry: -Math.PI / 4 },
  { f: L(1).f1, x: -0.6, y: 3.4, ry: -Math.PI / 4 },
  { f: L(2).f0, x: 0.2, y: 3.3, ry: -Math.PI / 4 },
  { f: L(2).f0 + 70, x: 0.0, y: 2.9, ry: -Math.PI / 4 }, // goyah, menukik sedikit
  { f: L(2).f1, x: -0.8, y: 2.6, ry: -Math.PI / 4 },     // berbalik ke dahan
  { f: L(3).f0 + 40, x: -3.4, y: PERCH_Y, ry: -Math.PI / 4 }, // hinggap lesu
  { f: L(3).f1, x: -3.4, y: PERCH_Y, ry: -Math.PI / 4 },
  { f: L(4).f0 + 30, x: -3.4, y: PERCH_Y, ry: -Math.PI / 4 }, // menengadah
  { f: L(4).f0 + 60, x: -3.2, y: 2.9, ry: -Math.PI / 4 },      // lepas landas
  { f: L(4).f1, x: -1.2, y: 2.6, ry: -Math.PI / 4 },            // menuju semak
  { f: L(5).f0 + 50, x: 0.6, y: 1.9, ry: -Math.PI / 4 },        // menyambar kancing
  { f: L(5).f0 + 110, x: 1.6, y: 1.7, ry: -Math.PI / 4 },       // terbang rendah
  { f: L(5).f0 + 200, x: 3.2, y: 3.2, ry: -Math.PI / 4 },       // naik ke sarang
  { f: L(5).f1 - 40, x: 3.6, y: NEST_Y, ry: -Math.PI / 4 },    // mendarat di sarang
  { f: END, x: 3.6, y: NEST_Y, ry: -Math.PI / 4 },
];
// Kupu-kupu: melayang di atas → menuntun → terkejut (line 2) → mendekat
// menenangkan (3) → memimpin ke semak (4) → menuntun dari atas (5) →
// berdampingan di sarang.
const BUTT_KEYS = [
  { f: 0, x: -1.8, y: 5.2, z: 0.3, ry: -Math.PI / 4 },
  { f: L(1).f0, x: -1.0, y: 5.3, z: 0.3, ry: -Math.PI / 4 },
  { f: L(1).f1, x: 1.2, y: 5.2, z: 0.3, ry: -Math.PI / 4 },
  { f: L(2).f1, x: 2.0, y: 5.4, z: 0.4, ry: -Math.PI / 4 }, // terkejut, naik menjauh
  { f: L(3).f0 + 40, x: -1.9, y: 3.9, z: 0.3, ry: -Math.PI / 4 }, // mendekat ke dahan
  { f: L(3).f1, x: -2.1, y: 3.8, z: 0.3, ry: -Math.PI / 4 },
  { f: L(4).f1, x: -0.6, y: 3.8, z: 0.3, ry: -Math.PI / 4 },       // memimpin ke semak
  { f: L(5).f0 + 50, x: 2.0, y: 4.4, z: 0.3, ry: -Math.PI / 4 },   // di atas semak
  { f: L(5).f0 + 150, x: 2.8, y: 4.3, z: 0.3, ry: -Math.PI / 4 },  // di atas gagak
  { f: L(5).f1 - 40, x: 2.5, y: 5.3, z: 0.3, ry: -Math.PI / 4 },   // di samping sarang
  { f: END, x: 2.5, y: 5.3, z: 0.3, ry: -Math.PI / 4 },
];

const SUN_MORNING = new THREE.Color("#ffd94d");
const SUN_LATE = new THREE.Color("#ffb84d");

/** Posisi ujung paruh gagak (tempat kancing digigit) dalam koordinat dunia. */
function beakPos(crow: { x: number; y: number; ry: number }): [number, number, number] {
  const ox = 0.8, oy = 0.85;
  const c = Math.cos(crow.ry), s = Math.sin(crow.ry);
  return [
    crow.x + ox * c * 1.15,
    crow.y + oy * 1.15,
    0.15 - ox * s * 1.15,
  ];
}

export function poseFrame(frame: number, refs: GagakRefs, camera: THREE.PerspectiveCamera) {
  const f = frame;
  const line = lineAt(LINES, f);
  const crowM = mouthVal(MOUTH, "crow", f);
  const buttM = mouthVal(MOUTH, "butterfly", f);

  // ---- fase gerak ----------------------------------------------------------
  const gust = sstep(L(2).f0 + 20, L(2).f0 + 45, f) * (1 - sstep(L(2).f0 + 55, L(2).f0 + 85, f));
  const droop = sstep(L(3).f0 + 20, L(3).f0 + 60, f) * (1 - sstep(L(4).f0 + 20, L(4).f0 + 60, f));
  const lookUp = sstep(L(4).f0 + 10, L(4).f0 + 45, f) * (1 - sstep(L(4).f0 + 60, L(4).f0 + 90, f));
  const reassure = sstep(L(3).f0 + 20, L(3).f0 + 55, f) * (1 - sstep(L(3).f1 - 30, L(3).f1, f));
  const sunLow = sstep(L(4).f0, L(5).f1, f);
  const perched = f >= L(3).f0 + 40 && f < L(4).f0 + 60;
  const atNest = f >= L(5).f1 - 40;

  // ---- gagak ---------------------------------------------------------------
  const crow = keyLerp(CROW_KEYS, f);
  const flyBob = perched || atNest ? 0 : Math.sin(f * 0.3) * 0.07;
  refs.crow.position.set(crow.x, crow.y + flyBob, 0);
  refs.crow.rotation.y = crow.ry;
  // badan: goyah saat angin (line 2), jongkok antisipasi sebelum lepas
  // landas, menunduk lesu (line 3), napas halus; squash sebelum lepas
  // landas, stretch saat terbang
  const crouch = sstep(L(4).f0 + 30, L(4).f0 + 55, f) * (1 - sstep(L(4).f0 + 55, L(4).f0 + 70, f));
  const breathe = Math.sin(f * 0.07) * 0.02;
  const flying = perched || atNest ? 0 : 1;
  refs.crowBodyG.scale.set(1 + 0.06 * crouch - 0.03 * flying, 1 - 0.1 * crouch + 0.05 * flying - 0.06 * droop, 1);
  refs.crowBodyG.position.y = breathe - 0.05 * droop - 0.04 * crouch;
  refs.crowBodyG.rotation.z = 0.16 * gust * Math.sin(f * 0.5) - 0.1 * droop + Math.sin(f * 0.1) * 0.02;
  // sayap: kepak kuat saat terbang, terlipat saat hinggap, terkulai lesu,
  // kepak gembira di penutup
  const joyFlap = line === 5 && f >= L(5).f1 - 60
    ? Math.sin((f - (L(5).f1 - 60)) * 0.3) * 0.4 * sstep(L(5).f1 - 60, L(5).f1 - 30, f)
    : 0;
  const flap = flying
    ? 0.55 + 0.5 * Math.sin(f * 0.55)
    : 0.08 + Math.sin(f * 0.06) * 0.03;
  refs.crowWingL.rotation.x = flap + 0.3 * droop + joyFlap;
  refs.crowWingR.rotation.x = -flap - 0.3 * droop - joyFlap;
  // ekor: follow-through — menyusul gerak badan, berkibar saat terbang
  refs.crowTailG.rotation.z = 0.2 * (flying ? Math.sin(f * 0.5) : 0) + Math.sin(f * 0.12) * 0.08;
  refs.crowTailG.rotation.y = Math.sin(f * 0.1) * 0.15;
  // kaki: menekuk saat terbang, menapak saat hinggap/mendarat
  refs.crowFootL.rotation.z = 0.5 * flying;
  refs.crowFootR.rotation.z = 0.5 * flying;
  // kepala: angguk saat bicara, menunduk lesu (3), menengadah (4),
  // menunduk mengambil kancing (5 awal)
  const grab = sstep(L(5).f0 + 30, L(5).f0 + 55, f) * (1 - sstep(L(5).f0 + 70, L(5).f0 + 95, f));
  refs.crowHeadG.rotation.z = -0.35 * droop + 0.3 * lookUp - 0.3 * grab
    + Math.sin(f * 0.45) * 0.035 * crowM + Math.sin(f * 0.05) * 0.02;
  refs.crowHeadG.rotation.y = -0.3 * lookUp + Math.sin(f * 0.04) * 0.08;
  refs.crowBeakLowG.rotation.z = -crowM * 0.45;
  applyBlink(refs.crowEyeL, refs.crowEyeR, f, 60, 120);

  // ---- kupu-kupu -----------------------------------------------------------
  const butt = keyLerp(BUTT_KEYS, f);
  const hoverBob = Math.sin(f * 0.22) * 0.09 + Math.sin(f * 0.09) * 0.05;
  refs.butterfly.position.set(butt.x, butt.y + hoverBob, butt.z);
  refs.butterfly.rotation.y = butt.ry;
  // badan: condong maju saat menuntun, tegak saat menenangkan
  refs.buttBodyG.rotation.z = -0.1 * sstep(L(1).f0, L(1).f0 + 40, f)
    * (1 - sstep(L(1).f1 - 20, L(1).f1, f)) + 0.05 * reassure;
  refs.buttBodyG.rotation.y = Math.sin(f * 0.05) * 0.05;
  refs.buttBodyG.position.y = Math.sin(f * 0.11) * 0.03;
  // sayap: kepak lembut terus (kupu-kupu tidak pernah diam), lebih cepat
  // saat bicara, melambat saat menenangkan; dihedral dasar ±0.45/±0.35
  // supaya sayap TIDAK PERNAH terbaca edge-on dari kamera depan
  const flapSpeed = 0.55 + 0.3 * buttM - 0.2 * reassure;
  const flapAmp = 0.5 + 0.15 * buttM - 0.15 * reassure;
  const flapB = flapAmp * Math.sin(f * flapSpeed);
  refs.buttWingUL.rotation.x = 0.45 + flapB;
  refs.buttWingUR.rotation.x = -0.45 - flapB;
  refs.buttWingLL.rotation.x = 0.35 + flapAmp * Math.sin(f * flapSpeed + 0.9);
  refs.buttWingLR.rotation.x = -0.35 - flapAmp * Math.sin(f * flapSpeed + 0.9);
  // kepala: angguk saat bicara, menunduk memberi isyarat tenang (line 3)
  refs.buttHeadG.rotation.z = -0.12 * reassure
    + Math.sin(f * 0.45) * 0.05 * buttM + Math.sin(f * 0.05) * 0.02;
  refs.buttHeadG.rotation.y = Math.sin(f * 0.04 + 2.0) * 0.08;
  applyBlink(refs.buttEyeL, refs.buttEyeR, f, 95, 130);

  // ---- kancing emas --------------------------------------------------------
  // dibawa di paruh → jatuh ke semak (line 2) → diam di semak → diambil
  // lagi (line 5) → dibawa rendah ke sarang → diletakkan di sarang.
  const dropStart = L(2).f0 + 35;
  const dropEnd = L(2).f0 + 75;
  const pickStart = L(5).f0 + 55;
  const pickEnd = L(5).f0 + 90;
  const nestStart = L(5).f1 - 30;
  const dropFrom = beakPos(keyLerp(CROW_KEYS, dropStart));
  let btnPos: [number, number, number];
  let btnRotZ = Math.sin(f * 0.05) * 0.15;
  if (f < dropStart) {
    btnPos = beakPos(crow);
  } else if (f < dropEnd) {
    const t = clamp01((f - dropStart) / (dropEnd - dropStart));
    btnPos = [
      lerp(dropFrom[0], BUSH_POS[0], t),
      lerp(dropFrom[1], BUSH_POS[1], t * t),
      lerp(dropFrom[2], BUSH_POS[2], t),
    ];
    btnRotZ = t * 5;
  } else if (f < pickStart) {
    btnPos = BUSH_POS;
    btnRotZ = 0.3 + Math.sin(f * 0.1) * 0.05;
  } else if (f < pickEnd) {
    const t = clamp01((f - pickStart) / (pickEnd - pickStart));
    const bp = beakPos(crow);
    btnPos = [lerp(BUSH_POS[0], bp[0], t), lerp(BUSH_POS[1], bp[1], t), lerp(BUSH_POS[2], bp[2], t)];
    btnRotZ = lerp(0.3, 0, t);
  } else if (f < nestStart) {
    btnPos = beakPos(crow);
  } else {
    const t = clamp01((f - nestStart) / 30);
    const bp = beakPos(crow);
    btnPos = [lerp(bp[0], NEST_POS[0], t), lerp(bp[1], NEST_POS[1], t), lerp(bp[2], NEST_POS[2], t)];
    btnRotZ = lerp(0, 0.2, t);
  }
  refs.buttonG.position.set(...btnPos);
  refs.buttonG.rotation.set(0, crow.ry * 0.3, btnRotZ);
  const glint = 0.7 + 0.5 * Math.abs(Math.sin(f * 0.12));
  refs.buttonGlint.scale.setScalar(glint);

  // ---- semak berduri + dahan ----------------------------------------------
  // semak bergoyang saat kancing jatuh menimpanya, lalu mereda
  const bushShake = sstep(dropStart, dropStart + 15, f) * (1 - sstep(dropStart + 60, dropStart + 120, f));
  refs.thornBush.rotation.z = 0.05 * bushShake * Math.sin(f * 0.6) + Math.sin(f * 0.03) * 0.01;
  refs.thorns.forEach((tg) => {
    const ph = tg.userData.phase as number;
    tg.rotation.z = Math.sin(f * 0.04 + ph) * 0.06 + 0.15 * bushShake * Math.sin(f * 0.6 + ph);
  });
  // dahan bergoyang pelan; bergetar saat gagak hinggap
  const landShake = sstep(L(3).f0 + 30, L(3).f0 + 45, f) * (1 - sstep(L(3).f0 + 80, L(3).f0 + 140, f));
  refs.branchG.rotation.z = Math.sin(f * 0.03) * 0.008 + 0.05 * landShake * Math.sin(f * 0.5);
  refs.leaves.forEach((lg) => {
    const ph = lg.userData.phase as number;
    lg.rotation.z = Math.sin(f * 0.04 + ph) * 0.07 + 0.12 * gust * Math.sin(f * 0.45 + ph);
  });
  refs.treeLeaves.forEach((lg) => {
    const ph = lg.userData.phase as number;
    lg.rotation.z = Math.sin(f * 0.04 + ph) * 0.05 + 0.1 * gust * Math.sin(f * 0.4 + ph);
  });

  // ---- matahari sore (line 4–5): turun + menghangat ------------------------
  refs.sun.position.set(
    lerp(-13.5, -11.5, sunLow),
    lerp(7.5, 5.8, sunLow),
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
  // di penutup, bingkai mengecil mengikuti sarang: lantai kiri dan bawah
  // naik supaya aksi tidak terdorong ke sudut kanan-atas
  const nestBlend = sstep(L(5).f0, L(5).f0 + 80, f);
  const crowL = crow.x - 0.9, crowR = crow.x + 0.9;
  const buttL = butt.x - 1.3, buttR = butt.x + 1.3;
  const left = Math.min(crowL, buttL, lerp(-2.6, 1.6, nestBlend));
  const right = Math.max(crowR, buttR, lerp(2.2, 4.9, nestBlend));
  const { mid: midX, z } = frameExtent(left, right, 1.0, 11, 19);
  // puncak bingkai: kupu-kupu di atas / sarang di penutup; bawah: tanah
  // (semak tempat kancing jatuh, y≈0) — naik di penutup mengikuti sarang
  const bottomY = lerp(0, 2.0, nestBlend);
  const topY = Math.max(butt.y + hoverBob + 0.9, crow.y + flyBob + 0.8, lerp(3.8, 5.4, nestBlend));
  const midY = (topY + bottomY) / 2 - 0.1;
  camera.position.set(midX * 0.95, midY + 0.35 + Math.sin(f * 0.016) * 0.05, z);
  camera.lookAt(midX * 0.97, midY - 0.3, 0);
}
