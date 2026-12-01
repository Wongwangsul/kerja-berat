import * as THREE from "three";
import { KanguruRefs } from "./world";
import {
  sstep, lerp, clamp01, keyLerp, lineAt, mouthVal, applyBlink,
  driftClouds, pulseSparkles, frameExtent,
} from "../../shared/kit";
import timing from "./timing.json";

const LINES = timing.lines;
const MOUTH = timing.mouth as unknown as Record<string, number[]>;
const L = (i: number) => LINES[i];
const END = timing.frames;

// Beats (giliran bicara, dari NASKAH.md + timing.json):
//  0  establishing: padang rumput pagi; Kanguru cokelat besar di kiri
//     dengan joey di kantong, Kura-kura hijau di kanan bawah; rumput
//     segar di kejauhan kanan. Kanguru menyampaikan fakta pembuka.
//  1  Kura-kura berjalan pelan mantap ke kanan memberi ritme; Kanguru
//     mengangguk, bersiap melompat (antisipasi: jongkok dulu)
//  2  Kanguru melompat TINGGI ke kanan — joey terguncang di kantong —
//     mendarat, kepala menoleh cemas ke kantong
//  3  Kanguru diam menunduk lesu di tengah padang; Kura-kura mengangkat
//     kepala memberi isyarat tenang
//  4  Kanguru menengadah ke arah rumput segar, gelisah; Kura-kura mulai
//     berjalan pelan memberi contoh langkah
//  5  Kanguru melompat kecil-kecil mengikuti langkah Kura-kura ke kanan
//     sampai ke rumput segar; joey tenang; kilau penutup, keduanya
//     berdampingan makan rumput

// ATURAN KERAS (pelajaran 25–26 Nov): arah hadap SELALU searah gerak —
// setiap perubahan arah PUTAR DI TEMPAT dulu, baru bergerak; target interaksi
// dijangkau KEPALA, bukan badan yang menembus; tokoh yang berbicara menghadap
// kamera/penonton (ry -π/4 = 3/4 ke kamera), tidak pernah membelakangi kamera;
// putaran 180° lewat sisi kamera (ry lewat -π/2). Kanguru & Kura-kura
// menghadap +x pada ry=0; ry=-π/4 = 3/4 ke kamera.

const ROO_HOME: [number, number] = [-2.4, 0.3];
const TUR_HOME: [number, number] = [0.4, 1.0];
const GRASS_X = 6.4;

function jumpY(f: number, w0: number, w1: number, h: number): number {
  if (f < w0 || f > w1) return 0;
  const u = (f - w0) / (w1 - w0);
  return h * 4 * u * (1 - u);
}

// Kanguru: diam di kiri (0–1) → lompat BESAR ke kanan (2) → lesu (3)
// → menengadah (4) → lompat kecil-kecil mengikuti kura-kura (5).
const ROO_KEYS = [
  { f: 0, x: ROO_HOME[0], z: ROO_HOME[1], ry: -Math.PI / 4 },
  { f: L(1).f0, x: ROO_HOME[0], z: ROO_HOME[1], ry: -Math.PI / 4 },
  { f: L(2).f0, x: ROO_HOME[0], z: ROO_HOME[1], ry: -Math.PI / 4 },
  { f: L(2).f0 + 30, x: -2.2, z: ROO_HOME[1], ry: -Math.PI / 4 },
  { f: L(2).f0 + 90, x: 0.6, z: ROO_HOME[1], ry: -Math.PI / 4 }, // mendarat sesudah lompat besar
  { f: L(2).f1, x: 0.6, z: ROO_HOME[1], ry: -Math.PI / 4 },
  { f: L(3).f1, x: 0.6, z: ROO_HOME[1], ry: -Math.PI / 4 },
  { f: L(4).f1, x: 0.6, z: ROO_HOME[1], ry: -Math.PI / 4 },
  { f: L(5).f0, x: 0.6, z: ROO_HOME[1], ry: -Math.PI / 4 },
  // lompat kecil-kecil: 4 lompatan merata sepanjang giliran 5,
  // sedikit mundur (z -0.3) supaya di penutup kura-kura di depan
  // (z 1.6) tidak tertutup badan kanguru
  { f: L(5).f0 + Math.round((L(5).f1 - L(5).f0) * 0.25), x: 1.75, z: 0.1, ry: -Math.PI / 4 },
  { f: L(5).f0 + Math.round((L(5).f1 - L(5).f0) * 0.5), x: 2.9, z: -0.1, ry: -Math.PI / 4 },
  { f: L(5).f0 + Math.round((L(5).f1 - L(5).f0) * 0.75), x: 4.05, z: -0.3, ry: -Math.PI / 4 },
  { f: L(5).f1 - 40, x: 5.6, z: -0.3, ry: -Math.PI / 4 },
  { f: END, x: 5.6, z: -0.3, ry: -Math.PI / 4 },
];
// Kura-kura: diam (0) → berjalan pelan ke kanan memberi ritme (1) →
// menunggu, menonton lompatan (2) → mendekat menenangkan (3) → berjalan
// pelan memberi contoh (4) → berjalan tenang ke rumput segar (5),
// di penutup maju ke depan (z 1.6) supaya tidak tertutup kanguru.
const TUR_KEYS = [
  { f: 0, x: TUR_HOME[0], z: TUR_HOME[1], ry: -Math.PI / 4 },
  { f: L(1).f0, x: TUR_HOME[0], z: TUR_HOME[1], ry: -Math.PI / 4 },
  { f: L(1).f1, x: 2.0, z: TUR_HOME[1], ry: -Math.PI / 4 },
  { f: L(2).f1, x: 2.0, z: TUR_HOME[1], ry: -Math.PI / 4 },
  { f: L(3).f0 + 40, x: 2.0, z: TUR_HOME[1], ry: -Math.PI / 4 },
  { f: L(3).f1, x: 2.0, z: TUR_HOME[1], ry: -Math.PI / 4 },
  { f: L(4).f1, x: 3.0, z: TUR_HOME[1], ry: -Math.PI / 4 },
  { f: L(5).f0, x: 3.0, z: TUR_HOME[1], ry: -Math.PI / 4 },
  { f: L(5).f1 - 40, x: 4.8, z: 1.6, ry: -Math.PI / 4 },
  { f: END, x: 4.8, z: 1.6, ry: -Math.PI / 4 },
];

export function poseFrame(frame: number, refs: KanguruRefs, camera: THREE.PerspectiveCamera) {
  const f = frame;
  const line = lineAt(LINES, f);
  const rooM = mouthVal(MOUTH, "kangaroo", f);
  const turM = mouthVal(MOUTH, "turtle", f);

  // ---- fase gerak ----------------------------------------------------------
  // lompat besar (line 2): antisipasi jongkok → melayang → mendarat
  const bigJump = jumpY(f, L(2).f0 + 30, L(2).f0 + 90, 2.0);
  const bigAir = clamp01(bigJump / 2.0);
  const rooCrouchBig = sstep(L(2).f0, L(2).f0 + 30, f) * (1 - sstep(L(2).f0 + 30, L(2).f0 + 50, f));
  // joey terguncang: mulai di udara, puncak sesaat sesudah mendarat
  const joeyShake = sstep(L(2).f0 + 45, L(2).f0 + 75, f) * (1 - sstep(L(2).f0 + 110, L(2).f0 + 160, f));
  // lesu (line 3), pulih di line 4
  const droop = sstep(L(3).f0 + 15, L(3).f0 + 55, f) * (1 - sstep(L(4).f0, L(4).f0 + 40, f));
  // menengadah ke rumput segar (line 4)
  const lookUp = sstep(L(4).f0 + 10, L(4).f0 + 45, f) * (1 - sstep(L(5).f0, L(5).f0 + 20, f));
  // kura-kura menenangkan (line 3): kepala terangkat, angguk pelan
  const reassure = sstep(L(3).f0 + 20, L(3).f0 + 55, f) * (1 - sstep(L(3).f1 - 30, L(3).f1, f));
  // lompat kecil-kecil (line 5): 4 lompatan merata
  const hopSpan = L(5).f1 - L(5).f0;
  const smallHop =
    jumpY(f, L(5).f0, L(5).f0 + hopSpan * 0.25, 0.45) +
    jumpY(f, L(5).f0 + hopSpan * 0.25, L(5).f0 + hopSpan * 0.5, 0.45) +
    jumpY(f, L(5).f0 + hopSpan * 0.5, L(5).f0 + hopSpan * 0.75, 0.45) +
    jumpY(f, L(5).f0 + hopSpan * 0.75, L(5).f1 - 40, 0.45);
  const smallAir = clamp01(smallHop / 0.45);
  const air = Math.max(bigAir, smallAir * 0.6);
  // kura-kura berjalan di line 1, 4, dan 5
  const turWalking =
    (f >= L(1).f0 && f <= L(1).f1 ? 1 : 0) +
    (f >= L(4).f0 && f <= L(4).f1 ? 1 : 0) +
    (f >= L(5).f0 && f <= L(5).f1 - 40 ? 1 : 0);
  const walking = Math.min(1, turWalking);
  // makan rumput bersama di penutup
  const eating = sstep(L(5).f1 - 50, L(5).f1 - 20, f);
  const happy = sstep(L(5).f1 - 60, L(5).f1 - 20, f);

  // ---- kanguru -------------------------------------------------------------
  const roo = keyLerp(ROO_KEYS, f);
  const rooY = bigJump + smallHop;
  refs.kangaroo.position.set(roo.x, rooY, roo.z);
  refs.kangaroo.rotation.y = roo.ry;
  // badan: jongkok antisipasi sebelum lompat besar, stretch di udara,
  // menunduk lesu (line 3), napas halus; squash saat mendarat
  const landSquash = sstep(L(2).f0 + 90, L(2).f0 + 100, f) * (1 - sstep(L(2).f0 + 100, L(2).f0 + 125, f));
  const breathe = Math.sin(f * 0.07) * 0.02;
  refs.rooBodyG.position.y = 0.95 - 0.12 * rooCrouchBig - 0.08 * landSquash + breathe - 0.05 * droop;
  refs.rooBodyG.scale.set(
    1 + 0.08 * rooCrouchBig + 0.06 * landSquash,
    1 - 0.14 * rooCrouchBig - 0.1 * landSquash + 0.1 * bigAir + 0.04 * smallAir - 0.06 * droop,
    1,
  );
  refs.rooBodyG.rotation.z = 0.1 * bigAir + 0.06 * smallAir - 0.08 * droop + 0.05 * happy
    + Math.sin(f * 0.1) * 0.015;
  // kaki belakang: menekuk di udara, menapak di tanah
  refs.rooLegL.rotation.z = 0.7 * air + 0.15 * happy * Math.sin(f * 0.4);
  refs.rooLegR.rotation.z = 0.7 * air - 0.15 * happy * Math.sin(f * 0.4);
  // lengan: terangkat cemas saat joey terguncang, tenang di penutup
  const worryArms = joeyShake;
  refs.rooArmL.rotation.z = -0.5 * worryArms - 0.2 * happy + Math.sin(f * 0.08) * 0.04;
  refs.rooArmR.rotation.z = 0.5 * worryArms + 0.2 * happy - Math.sin(f * 0.08) * 0.04;
  refs.rooArmL.rotation.x = -0.4 * reassure * 0 + Math.sin(f * 0.06) * 0.05;
  refs.rooArmR.rotation.x = 0.4 * reassure * 0 - Math.sin(f * 0.06) * 0.05;
  // ekor: follow-through — menyusul gerak badan, terangkat saat melompat
  refs.rooTailG.rotation.z = -0.35 * bigAir - 0.15 * smallAir + Math.sin(f * 0.12) * 0.05;
  refs.rooTailG.rotation.y = Math.sin(f * 0.1) * 0.25;
  // kepala: angguk saat bicara, menunduk cemas ke kantong (ujung line 2),
  // menunduk lesu (3), menengadah ke rumput segar (4), menunduk makan (5 akhir)
  const lookPouch = sstep(L(2).f0 + 85, L(2).f0 + 115, f) * (1 - sstep(L(3).f0 + 10, L(3).f0 + 50, f));
  refs.rooHeadG.rotation.z = -0.3 * lookPouch - 0.3 * droop + 0.28 * lookUp - 0.35 * eating
    + Math.sin(f * 0.5) * 0.05 * rooM + Math.sin(f * 0.05) * 0.02;
  refs.rooHeadG.rotation.y = -0.25 * lookPouch + 0.15 * lookUp + Math.sin(f * 0.04 + 1.2) * 0.12 * (1 - bigAir);
  refs.rooJawG.rotation.z = -rooM * 0.4;
  // telinga: follow-through — tertinggal saat melompat, berkibar pelan
  refs.rooEarL.rotation.x = -0.15 * bigAir + Math.sin(f * 0.07) * 0.05 - 0.1 * joeyShake * Math.sin(f * 0.9);
  refs.rooEarR.rotation.x = 0.15 * bigAir - Math.sin(f * 0.07) * 0.05 + 0.1 * joeyShake * Math.sin(f * 0.9);
  applyBlink(refs.rooEyeL, refs.rooEyeR, f, 60, 120);

  // ---- joey di kantong -----------------------------------------------------
  // tenang mengintip biasa; saat terguncang: kepala bergetar cepat +
  // telinga berkibar, lalu merunduk sebentar ke dalam kantong
  const joeyDuck = sstep(L(2).f0 + 95, L(2).f0 + 115, f) * (1 - sstep(L(2).f0 + 140, L(2).f0 + 180, f));
  refs.joeyG.position.y = -0.14 - 0.12 * joeyDuck + Math.sin(f * 0.09) * 0.01;
  refs.joeyHeadG.rotation.z = 0.35 * joeyShake * Math.sin(f * 0.9) + Math.sin(f * 0.11) * 0.04;
  refs.joeyHeadG.rotation.y = Math.sin(f * 0.06) * 0.15;
  refs.joeyEarL.rotation.x = -0.2 * joeyShake * Math.sin(f * 0.9 + 0.5);
  refs.joeyEarR.rotation.x = 0.2 * joeyShake * Math.sin(f * 0.9 + 0.5);

  // ---- kura-kura -----------------------------------------------------------
  const tur = keyLerp(TUR_KEYS, f);
  const walkBob = walking ? Math.abs(Math.sin(f * 0.35)) * 0.04 : 0;
  refs.turtle.position.set(tur.x, walkBob, tur.z);
  refs.turtle.rotation.y = tur.ry;
  // badan: bergoyang pelan mengikuti langkah, napas halus
  refs.turBodyG.position.y = 0.42 + Math.sin(f * 0.07) * 0.015 + walkBob * 0.5;
  refs.turBodyG.rotation.z = 0.04 * walking * Math.sin(f * 0.35) + 0.02 * Math.sin(f * 0.05);
  refs.turBodyG.rotation.y = 0.05 * walking * Math.sin(f * 0.35 + 1.0);
  // kaki: langkah pelan berselang-seling (diagonal), diam saat berhenti
  const step = walking * 0.35 * Math.sin(f * 0.35);
  refs.turLegFL.rotation.z = step;
  refs.turLegBR.rotation.z = step;
  refs.turLegFR.rotation.z = -step;
  refs.turLegBL.rotation.z = -step;
  // ekor: bergoyang pelan mengikuti langkah
  refs.turTailG.rotation.y = Math.sin(f * 0.1) * 0.2 + 0.1 * walking * Math.sin(f * 0.35);
  // kepala: angguk saat bicara, terangkat memberi isyarat tenang (line 3),
  // menunduk makan rumput di penutup
  refs.turHeadG.rotation.z = 0.22 * reassure - 0.3 * eating
    + Math.sin(f * 0.5) * 0.05 * turM + Math.sin(f * 0.05) * 0.02;
  refs.turHeadG.rotation.y = Math.sin(f * 0.04 + 2.0) * 0.1;
  refs.turJawG.rotation.z = -turM * 0.35;
  applyBlink(refs.turEyeL, refs.turEyeR, f, 95, 130);

  // ---- rumput segar: helai bergoyang pelan, makin hidup di penutup -------
  refs.grassBlades.forEach((bg) => {
    const ph = bg.userData.phase as number;
    bg.rotation.z = Math.sin(f * 0.04 + ph) * 0.08 + 0.05 * happy * Math.sin(f * 0.15 + ph);
  });
  refs.flowers.forEach((fl, i) => {
    fl.rotation.z = Math.sin(f * 0.03 + i * 0.7) * 0.06;
  });
  refs.bushes.forEach((b, i) => {
    b.rotation.z = Math.sin(f * 0.03 + i * 1.3) * 0.02;
  });
  driftClouds(refs.clouds, f, 0.0008);
  pulseSparkles(refs.sparkles, f, line === 5 && f >= L(5).f1 - 80);

  // ---- kamera: bingkai dari rentang sebenarnya ------------------------------
  // di penutup, bingkai menggeser mengikuti rumput segar
  const grassBlend = sstep(L(5).f0, L(5).f0 + 80, f);
  const rooL = roo.x - 1.3, rooR = roo.x + 1.3;
  const turL = tur.x - 1.0, turR = tur.x + 1.0;
  const left = Math.min(rooL, turL, lerp(-3.7, 3.9, grassBlend));
  const right = Math.max(rooR, turR, lerp(1.4, 7.7, grassBlend));
  const { mid: midX, z } = frameExtent(left, right, 1.0, 11, 19);
  // puncak bingkai: kepala kanguru (+ lompatan) ; bawah: tanah
  const rooTop = 3.5 + rooY;
  const topY = Math.max(rooTop + 0.6, 2.2, lerp(3.6, 3.2, grassBlend));
  const bottomY = 0;
  const midY = (topY + bottomY) / 2 - 0.1;
  camera.position.set(midX * 0.95, midY + 0.35 + Math.sin(f * 0.016) * 0.05, z);
  camera.lookAt(midX * 0.97, midY - 0.3, 0);
}
