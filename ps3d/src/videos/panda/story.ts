import * as THREE from "three";
import { PandaRefs } from "./world";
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
//  0  establishing: rumpun bambu sore; Panda bangga menunjukkan pergelangan
//     (jempol palsu), Beruang di samping mengendus udara
//  1  Beruang mencium aroma bambu; Panda memetik batang muda
//  2  Panda menggigit batang keras — meringis, batang pahit terlepas;
//     Panda menunduk kecewa
//  3  Panda diam kecewa; Beruang mendekat, mengangkat kaki depan memberi
//     isyarat tenang
//  4  Panda menengadah ke arah Beruang; rumpun bambu menjulang di sekeliling
//  5  Beruang mencium ujung bambu, Panda memetik yang harum dan lentur —
//     keduanya mengunyah bambu manis bersama; kilau penutup, berdampingan

// ATURAN KERAS: arah hadap SELALU searah gerak — setiap perubahan arah
// PUTAR DI TEMPAT dulu, baru bergerak; target interaksi dijangkau KEPALA,
// bukan badan yang menembus; tokoh yang berbicara menghadap 3/4 ke kamera
// (ry -π/4 = 3/4 ke kamera untuk hewan menghadap +x; ry 5π/4 untuk hewan
// menghadap -x). Panda menghadap +x pada ry=0; Beruang menghadap +x pada ry=0.

const PANDA_HOME: [number, number] = [-1.9, 0.6];
const BEAR_HOME: [number, number] = [1.9, 1.1];
const DROP_F = L(2).f0 + 75; // batang pahit terlepas, tengah giliran 2
const CHEW_F = L(5).f0 + 120; // keduanya mengunyah bambu manis bersama

export function poseFrame(frame: number, refs: PandaRefs, camera: THREE.PerspectiveCamera) {
  const f = frame;
  const line = lineAt(LINES, f);
  const pandaM = mouthVal(MOUTH, "panda", f);
  const bearM = mouthVal(MOUTH, "bear", f);

  // ---- panda ----------------------------------------------------------------
  const PANDA_KEYS = [
    { f: 0, x: PANDA_HOME[0], z: PANDA_HOME[1], ry: -Math.PI / 4 },
    { f: L(1).f0, x: PANDA_HOME[0], z: PANDA_HOME[1], ry: -Math.PI / 4 },
    { f: L(1).f0 + 60, x: -1.3, z: 0.9, ry: -Math.PI / 4 }, // melangkah memetik
    { f: L(2).f1, x: -1.3, z: 0.9, ry: -Math.PI / 4 },
    { f: L(3).f1, x: -1.3, z: 0.9, ry: -0.15 }, // menoleh ke Beruang
    { f: L(5).f0, x: -1.3, z: 0.9, ry: -0.15 },
    { f: L(5).f0 + 90, x: -1.0, z: 1.0, ry: -Math.PI / 4 }, // memetik yang harum
    { f: END, x: -1.0, z: 1.0, ry: -Math.PI / 4 }, // penutup berdampingan
  ];
  const panda = keyLerp(PANDA_KEYS, f);

  // bangga (line 0): tunjuk pergelangan — kaki depan kiri terangkat
  const showWrist = sstep(15, 55, f) * (1 - sstep(L(1).f0 - 10, L(1).f0 + 20, f));
  // antisipasi sebelum memetik: jongkok kecil lalu meraih (line 1)
  const reach = sstep(L(1).f0 + 20, L(1).f0 + 60, f) * (1 - sstep(L(2).f0, L(2).f0 + 20, f));
  const crouch = sstep(L(1).f0 + 10, L(1).f0 + 30, f) * (1 - sstep(L(1).f0 + 35, L(1).f0 + 55, f));
  // meringis menggigit batang keras (line 2): kepala menggeleng cepat
  const grimace = sstep(L(2).f0 + 15, L(2).f0 + 40, f) * (1 - sstep(DROP_F, DROP_F + 25, f));
  // kecewa sesudah batang terlepas (sisa line 2 + line 3), pulih di line 4
  const droop = sstep(DROP_F + 10, DROP_F + 50, f) * (1 - sstep(L(4).f0, L(4).f0 + 40, f));
  // menengadah ke Beruang (line 4) / gembira (penutup)
  const lookUp = sstep(L(4).f0 + 10, L(4).f0 + 40, f) * (1 - sstep(L(5).f0, L(5).f0 + 15, f));
  const happy = sstep(CHEW_F + 10, CHEW_F + 50, f);
  const breathe = Math.sin(f * 0.07) * 0.02;

  refs.panda.position.set(panda.x, 0, panda.z);
  refs.panda.rotation.y = panda.ry;
  refs.pandaBodyG.position.y = 0.85 - 0.1 * crouch - 0.08 * droop + breathe;
  refs.pandaBodyG.scale.set(1 + 0.05 * crouch, 1 - 0.08 * crouch - 0.05 * droop + 0.03 * happy, 1);
  refs.pandaBodyG.rotation.z = -0.04 * droop + 0.03 * happy;
  // kaki: melangkah kecil saat memetik, kaki depan terangkat saat bangga/meraih
  const stepPh = f * 0.3;
  const stepping = sstep(L(1).f0 + 10, L(1).f0 + 40, f) * (1 - sstep(L(2).f0, L(2).f0 + 15, f))
    + sstep(L(5).f0 + 20, L(5).f0 + 60, f) * (1 - sstep(L(5).f0 + 90, L(5).f0 + 110, f));
  refs.pandaLegFL.rotation.z = Math.sin(stepPh) * 0.2 * stepping
    + 0.9 * showWrist + 0.7 * reach;
  refs.pandaLegFR.rotation.z = Math.sin(stepPh + Math.PI) * 0.2 * stepping + 0.5 * reach;
  refs.pandaLegBL.rotation.z = Math.sin(stepPh + Math.PI) * 0.2 * stepping;
  refs.pandaLegBR.rotation.z = Math.sin(stepPh) * 0.2 * stepping;
  // kepala: bangga ke atas (0), meraih (1), meringis menggeleng (2),
  // menunduk lesu (3), menengadah ke Beruang (4), gembira mengunyah (5)
  const nod = Math.sin((f - (L(0).f0 + 15)) * 0.22) * 0.06
    * sstep(L(0).f0 + 15, L(0).f0 + 45, f) * (1 - sstep(L(0).f1 - 20, L(0).f1, f));
  const shake = grimace > 0.01 ? Math.sin(f * 0.9) * 0.18 * grimace : 0;
  const happyNod = happy > 0.01 ? Math.sin((f - CHEW_F) * 0.18) * 0.08 * happy : 0;
  refs.pandaHeadG.rotation.z = nod + 0.1 * showWrist - 0.12 * reach - 0.3 * droop
    + 0.15 * lookUp + 0.1 * happy + happyNod + Math.sin(f * 0.05) * 0.02;
  refs.pandaHeadG.rotation.y = shake - 0.15 * lookUp + Math.sin(f * 0.5) * 0.04 * pandaM;
  // mengunyah penutup: rahang berdenyut walau mulut TTS sudah selesai
  const chewP = f >= CHEW_F ? 0.5 + 0.5 * Math.sin((f - CHEW_F) * 0.45) : 0;
  refs.pandaJawG.rotation.z = -pandaM * 0.4 - 0.3 * chewP * happy - 0.25 * grimace;
  // telinga: menekuk saat meringis/kecewa, tegak saat gembira
  refs.pandaEarL.rotation.x = -0.1 - 0.25 * grimace - 0.15 * droop + 0.1 * happy
    + Math.sin(f * 0.06) * 0.04;
  refs.pandaEarR.rotation.x = 0.1 + 0.25 * grimace + 0.15 * droop - 0.1 * happy
    - Math.sin(f * 0.06) * 0.04;
  applyBlink(refs.pandaEyeL, refs.pandaEyeR, f, 60, 130);
  // potongan keras di mulut hanya selama menggigit; potongan manis di penutup
  refs.biteBambooG.visible = f >= L(2).f0 + 10 && f < DROP_F;
  refs.hardPieceG.visible = f >= DROP_F;
  refs.sweetPiecePandaG.visible = f >= CHEW_F;

  // ---- beruang ---------------------------------------------------------------
  const BEAR_KEYS = [
    { f: 0, x: BEAR_HOME[0], z: BEAR_HOME[1], ry: (5 * Math.PI) / 4 },
    { f: L(1).f0, x: BEAR_HOME[0], z: BEAR_HOME[1], ry: (5 * Math.PI) / 4 },
    { f: L(2).f1, x: BEAR_HOME[0], z: BEAR_HOME[1], ry: (5 * Math.PI) / 4 },
    // mendekat menenangkan TAPI berhenti di x 1.2 dengan ry tetap 5π/4:
    // kepala Beruang (offset ~1.2 ke arah Panda) berhenti di x ≈ 0.0,
    // jauh dari kepala Panda (x ≈ -0.9) — ronde 1: x 0.9 + ry π membuat
    // kepala Beruang mendarat tepat di atas kepala Panda dan menutupinya.
    { f: L(3).f0 + 50, x: 1.2, z: 1.3, ry: (5 * Math.PI) / 4 },
    { f: L(5).f0, x: 1.2, z: 1.3, ry: (5 * Math.PI) / 4 },
    { f: L(5).f0 + 60, x: 1.5, z: 1.2, ry: (5 * Math.PI) / 4 }, // ke bambu manis
    { f: END, x: 1.5, z: 1.2, ry: (5 * Math.PI) / 4 }, // penutup berdampingan
  ];
  const bear = keyLerp(BEAR_KEYS, f);
  // mengendus udara (line 0) / mencium aroma bambu (line 1) / mencium ujung
  // bambu manis (line 5): kepala menunduk ke arah bambu + hidung berdenyut
  const sniffAir = sstep(20, 60, f) * (1 - sstep(L(1).f0, L(1).f0 + 30, f));
  const sniffBamboo = sstep(L(1).f0 + 10, L(1).f0 + 40, f) * (1 - sstep(L(2).f0, L(2).f0 + 20, f));
  const sniffTip = sstep(L(5).f0 + 10, L(5).f0 + 50, f) * (1 - sstep(CHEW_F - 20, CHEW_F, f));
  // isyarat tenang (line 3): kaki depan terangkat
  const reassure = sstep(L(3).f0 + 15, L(3).f0 + 45, f) * (1 - sstep(L(3).f1 - 20, L(3).f1, f));
  const bearHappy = sstep(CHEW_F + 10, CHEW_F + 50, f);
  // antisipasi sebelum mendekat: jongkok kecil (line 3 awal)
  const bearCrouch = sstep(L(3).f0, L(3).f0 + 25, f) * (1 - sstep(L(3).f0 + 30, L(3).f0 + 50, f));

  refs.bear.position.set(bear.x, 0, bear.z);
  refs.bear.rotation.y = bear.ry;
  refs.bearBodyG.position.y = 1.15 - 0.1 * bearCrouch + Math.sin(f * 0.08) * 0.015;
  refs.bearBodyG.scale.set(1 + 0.05 * bearCrouch, 1 - 0.08 * bearCrouch + 0.03 * bearHappy, 1);
  refs.bearBodyG.rotation.z = 0.03 * bearHappy - 0.03 * sniffTip;
  // kaki belakang: melangkah pelan saat mendekat
  const bearStep = sstep(L(3).f0 + 10, L(3).f0 + 45, f) * (1 - sstep(L(3).f0 + 55, L(3).f0 + 70, f))
    + sstep(L(5).f0 + 10, L(5).f0 + 50, f) * (1 - sstep(L(5).f0 + 65, L(5).f0 + 80, f));
  const bearStepPh = f * 0.25;
  refs.bearLegL.rotation.z = Math.sin(bearStepPh) * 0.2 * bearStep;
  refs.bearLegR.rotation.z = Math.sin(bearStepPh + Math.PI) * 0.2 * bearStep;
  // lengan: terangkat memberi isyarat tenang (3), meraih ringan saat mencium
  const armUp = reassure + 0.3 * sniffTip;
  refs.bearArmL.rotation.z = -0.55 * armUp - 0.15 * bearHappy;
  refs.bearArmR.rotation.z = 0.55 * armUp + 0.15 * bearHappy;
  refs.bearArmL.rotation.x = -0.35 * reassure;
  refs.bearArmR.rotation.x = 0.35 * reassure;
  // kepala: mengendus (hidung naik-turun halus), menunduk ke bambu saat
  // mencium; rotasi z POSITIF = moncong ke atas, NEGATIF = menunduk
  const sniffWiggle = (sniffAir + sniffBamboo + sniffTip) > 0.01
    ? Math.sin(f * 0.55) * 0.05 * Math.min(1, sniffAir + sniffBamboo + sniffTip) : 0;
  refs.bearHeadG.rotation.z = 0.12 * sniffAir - 0.22 * sniffBamboo - 0.28 * sniffTip
    + 0.1 * bearHappy + sniffWiggle + Math.sin(f * 0.05) * 0.02;
  refs.bearHeadG.rotation.y = Math.sin(f * 0.04 + 1.2) * 0.12 * (1 - sniffTip)
    + Math.sin(f * 0.5) * 0.04 * bearM;
  const chewB = f >= CHEW_F ? 0.5 + 0.5 * Math.sin((f - CHEW_F) * 0.45 + 1.0) : 0;
  refs.bearJawG.rotation.z = -bearM * 0.4 - 0.3 * chewB * bearHappy;
  // telinga: tegak saat gembira, menekuk saat menenangkan
  refs.bearEarL.rotation.x = -0.1 - 0.15 * reassure + 0.1 * bearHappy + Math.sin(f * 0.07) * 0.04;
  refs.bearEarR.rotation.x = 0.1 + 0.15 * reassure - 0.1 * bearHappy - Math.sin(f * 0.07) * 0.04;
  applyBlink(refs.bearEyeL, refs.bearEyeR, f, 95, 120);
  refs.sweetPieceBearG.visible = f >= CHEW_F;

  // ---- properti: batang muda + batang manis ----------------------------------
  // batang muda: bersandar miring, condong ke panda saat dipetik, roboh
  // sesudah digigit (jatuh ke arah panda, rotasi z positif = puncak ke -x)
  const pickLean = sstep(L(1).f0 + 20, L(1).f0 + 70, f);
  const pickFall = sstep(DROP_F, DROP_F + 30, f);
  refs.pickStalkG.rotation.z = -0.45 + 0.55 * pickLean + 0.9 * pickFall;
  refs.pickStalkG.position.y = -0.55 * pickFall;
  // batang manis muncul saat giliran 5, condong ringan ke arah panda
  refs.sweetBambooG.visible = f >= L(5).f0;
  refs.sweetBambooG.rotation.z = -0.3 - 0.15 * sstep(L(5).f0 + 40, L(5).f0 + 90, f);

  // ---- lingkungan ------------------------------------------------------------
  driftClouds(refs.clouds, f);
  refs.bamboo.forEach((bg) => {
    const ph = bg.userData.phase as number;
    bg.rotation.z = Math.sin(f * 0.03 + ph) * 0.025;
  });
  refs.leafSway.forEach((lg) => {
    const ph = lg.userData.phase as number;
    lg.rotation.z = Math.sin(f * 0.04 + ph) * 0.12;
    lg.rotation.x = Math.cos(f * 0.033 + ph) * 0.07;
  });
  pulseSparkles(refs.sparkles, f, line === 5 && f >= CHEW_F);

  // ---- kamera: bingkai dari rentang sebenarnya -------------------------------
  // kepala panda ≈ 0.65 di depan akar (ry=0), ekor ≈ 0.6 di belakang;
  // kepala beruang ≈ 1.2 di depan akar, ekor ≈ 1.0 di belakang
  const panHeadX = panda.x + Math.cos(panda.ry) * 0.9;
  const panTailX = panda.x - Math.cos(panda.ry) * 0.9;
  const bearHeadX = bear.x + Math.cos(bear.ry) * 1.7;
  const bearTailX = bear.x - Math.cos(bear.ry) * 1.5;
  const left = Math.min(panTailX, bearTailX, -2.8);
  const right = Math.max(panHeadX, bearHeadX, bearTailX, 2.8);
  const { mid: midX, z } = frameExtent(left, right, 0.8, 11, 16);
  const headY = 3.1 + 0.1 * bearHappy;
  const midY = (0.2 + headY) / 2;
  camera.position.set(midX * 0.95, midY + 0.15 + Math.sin(f * 0.016) * 0.05, z);
  camera.lookAt(midX * 0.97, midY - 0.2, 0);
}
