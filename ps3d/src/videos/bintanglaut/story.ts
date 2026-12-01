import * as THREE from "three";
import { BintangRefs } from "./world";
import {
  sstep, lerp, clamp01, keyLerp, lineAt, mouthVal, applyBlink,
  pulseSparkles, frameExtent,
} from "../../shared/kit";
import timing from "./timing.json";

const LINES = timing.lines;
const MOUTH = timing.mouth as unknown as Record<string, number[]>;
const L = (i: number) => LINES[i];
const END = timing.frames;

// Beats (giliran bicara, dari timing.json):
//  0  establishing: Bintang Laut menempel di karang kiri, Gurita ungu di
//     kanan dengan delapan lengan; ombak bergulung di permukaan atas
//  1  Gurita merentangkan lengan menjaga dari samping; Bintang Laut
//     mengangguk, menempel kuat di karang
//  2  ombak besar menghantam dari atas, Bintang Laut terguncang, satu
//     lengan hampir terlepas — tubuh menegang menempel
//  3  Bintang Laut diam menunduk lesu di karang; Gurita mengangkat satu
//     lengan memberi isyarat tenang
//  4  Bintang Laut menengadah ke arah permukaan, gelisah; Gurita mulai
//     melilitkan lengan di sekelilingnya
//  5  Gurita melilit seperti jangkar, Bintang Laut menempel di celah
//     karang; ombak reda, gelembung naik; kilau penutup, keduanya
//     berdampingan

// ATURAN KERAS (pelajaran 25–26 Nov): arah hadap SELALU searah gerak —
// setiap perubahan arah PUTAR DI TEMPAT dulu, baru bergerak; target interaksi
// dijangkau KEPALA, bukan badan yang menembus; tokoh yang berbicara menghadap
// kamera/penonton (3/4 ke kamera), tidak pernah membelakangi kamera.
// Bintang Laut menghadap +z (kamera) pada ry=0; Gurita menghadap +x pada
// ry=0 dan dipegang pada ry≈-3π/4 — menghadap Bintang Laut (kiri) sekaligus
// 3/4 ke kamera — selama video, jadi ia tidak pernah berputar membelakangi.

const STAR_HOME: [number, number, number] = [-2.2, 0.1, 1.0];

// Bintang Laut: diam menempel di karang sepanjang cerita; hanya bergeser
// sedikit ke celah karang pada penutup (line 5).
const STAR_KEYS = [
  { f: 0, x: STAR_HOME[0], y: STAR_HOME[1], z: STAR_HOME[2] },
  { f: L(5).f0, x: STAR_HOME[0], y: STAR_HOME[1], z: STAR_HOME[2] },
  { f: L(5).f0 + 80, x: -2.1, y: -0.35, z: 0.95 }, // merapat ke celah karang
  { f: END, x: -2.1, y: -0.35, z: 0.95 },
];
// Gurita: melayang di kanan → menjaga dari samping (1) → mendekat prihatin
// (3) → bergerak masuk melilit (4) → di samping Bintang Laut, melilit
// seperti jangkar (5). Selalu menghadap kiri (ke Bintang Laut) + kamera.
const OCTO_KEYS = [
  { f: 0, x: 2.5, y: 0.3, z: 0.3, ry: -3 * Math.PI / 4 },
  { f: L(1).f0, x: 2.4, y: 0.35, z: 0.3, ry: -3 * Math.PI / 4 },
  { f: L(1).f1, x: 2.2, y: 0.3, z: 0.3, ry: -3 * Math.PI / 4 },
  { f: L(2).f1, x: 2.0, y: 0.25, z: 0.3, ry: -3 * Math.PI / 4 },
  { f: L(3).f1, x: 1.6, y: 0.2, z: 0.3, ry: -3 * Math.PI / 4 },
  { f: L(4).f0 + 60, x: 0.6, y: 0.0, z: 0.35, ry: -3 * Math.PI / 4 },
  { f: L(4).f1, x: 0.0, y: -0.1, z: 0.4, ry: -3 * Math.PI / 4 },
  { f: L(5).f0 + 60, x: -0.7, y: -0.15, z: 0.45, ry: -3 * Math.PI / 4 },
  { f: L(5).f1 - 40, x: -0.7, y: -0.15, z: 0.45, ry: -3 * Math.PI / 4 },
  { f: END, x: -0.7, y: -0.15, z: 0.45, ry: -3 * Math.PI / 4 },
];

/** Jendela halus 0..1 selama giliran i (naik/turun 15 frame di tepinya). */
function win(i: number, f: number): number {
  return sstep(L(i).f0 - 15, L(i).f0 + 15, f) * (1 - sstep(L(i).f1 - 15, L(i).f1 + 15, f));
}

export function poseFrame(frame: number, refs: BintangRefs, camera: THREE.PerspectiveCamera) {
  const f = frame;
  const line = lineAt(LINES, f);
  const starM = mouthVal(MOUTH, "starfish", f);
  const octoM = mouthVal(MOUTH, "octopus", f);

  // ---- fase gerak ----------------------------------------------------------
  const guard = win(1, f);
  const surge = sstep(L(2).f0 + 10, L(2).f0 + 40, f) * (1 - sstep(L(2).f0 + 80, L(2).f0 + 130, f));
  const shake = sstep(L(2).f0 + 25, L(2).f0 + 50, f) * (1 - sstep(L(2).f0 + 90, L(2).f1, f));
  const peel = sstep(L(2).f0 + 25, L(2).f0 + 55, f) * (1 - sstep(L(3).f0 + 20, L(3).f0 + 80, f));
  const droop = sstep(L(3).f0 + 20, L(3).f0 + 60, f) * (1 - sstep(L(4).f0 + 10, L(4).f0 + 50, f));
  const lookUp = sstep(L(4).f0 + 10, L(4).f0 + 45, f) * (1 - sstep(L(4).f0 + 60, L(4).f0 + 90, f));
  const reassure = sstep(L(3).f0 + 20, L(3).f0 + 55, f) * (1 - sstep(L(3).f1 - 30, L(3).f1, f));
  const wrap = sstep(L(4).f0 + 30, L(5).f0 + 80, f);
  const stick = sstep(L(1).f0 + 10, L(1).f0 + 50, f) * (1 - sstep(L(2).f0, L(2).f0 + 30, f));
  const listen = win(1, f) + win(3, f) + win(5, f); // Bintang Laut menyimak Gurita

  // ---- bintang laut --------------------------------------------------------
  const star = keyLerp(STAR_KEYS, f);
  const starShakeX = shake * Math.sin(f * 1.2) * 0.08;
  const starShakeY = shake * Math.sin(f * 1.7) * 0.05;
  refs.starfish.position.set(star.x + starShakeX, star.y + starShakeY, star.z);
  // menghadap kamera; saat menyimak, wajah menoleh 3/4 ke arah Gurita
  refs.starfish.rotation.y = 0.3 * Math.min(1, listen) + Math.sin(f * 0.04) * 0.03;
  refs.starfish.rotation.z = 0.15 * shake * Math.sin(f * 0.9) - 0.18 * droop;
  // badan: menempel kuat (pipih ke karang, line 1), menegang saat ombak (2),
  // lesu merosot (3), menengadah ke permukaan (4), napas halus
  const breathe = Math.sin(f * 0.07) * 0.02;
  refs.starBodyG.scale.set(
    1 + 0.04 * stick + 0.06 * shake - 0.03 * droop,
    1 - 0.06 * stick + 0.05 * shake - 0.08 * droop + breathe,
    1 - 0.08 * stick,
  );
  refs.starBodyG.position.y = breathe - 0.06 * droop;
  refs.starBodyG.rotation.x = -0.28 * lookUp + 0.15 * droop
    + Math.sin(f * 0.45) * 0.05 * starM + Math.sin(f * 0.05) * 0.02;
  // lengan: goyang pelan terus (tidak pernah membeku); lengan 3 (arah
  // bawah-kanan, ke Gurita) terkelupas dari karang saat ombak menghantam
  refs.starArms.forEach((arm, i) => {
    const ph = i * 1.3;
    const isPeelArm = i === 3;
    const baseWag = Math.sin(f * 0.05 + ph) * 0.05;
    arm.rotation.x = baseWag - 0.55 * peel * (isPeelArm ? 1 : 0);
    arm.rotation.z = (Math.PI / 2 + (i * 2 * Math.PI) / 5)
      + Math.sin(f * 0.04 + ph) * 0.04 + 0.3 * peel * (isPeelArm ? 1 : 0)
      - 0.06 * droop;
  });
  // mulut: membuka mengikuti track bicara
  refs.starMouth.scale.set(1 + 0.3 * starM, 0.7 + 1.3 * starM, 0.4);
  applyBlink(refs.starEyeL, refs.starEyeR, f, 45, 120);

  // ---- gurita --------------------------------------------------------------
  const octo = keyLerp(OCTO_KEYS, f);
  const hoverBob = Math.sin(f * 0.2) * 0.08 + Math.sin(f * 0.08) * 0.05;
  refs.octo.position.set(octo.x, octo.y + hoverBob + 0.1 * guard, octo.z);
  refs.octo.rotation.y = octo.ry + Math.sin(f * 0.04) * 0.03;
  // badan: napas (mantel mengembang-mengempis), condong saat bicara,
  // sedikit merapat saat melilit
  const octoBreathe = Math.sin(f * 0.07 + 1.0) * 0.025;
  refs.octoBodyG.scale.set(
    1 + octoBreathe + 0.05 * wrap,
    1 - octoBreathe * 0.7 - 0.04 * wrap,
    1 + octoBreathe * 0.5,
  );
  refs.octoBodyG.rotation.z = -0.08 * octoM + Math.sin(f * 0.06) * 0.02;
  // kepala: angguk saat bicara, menoleh ke Bintang Laut saat menenangkan
  refs.octoHeadG.rotation.z = Math.sin(f * 0.45) * 0.05 * octoM - 0.1 * reassure;
  refs.octoHeadG.rotation.y = Math.sin(f * 0.04 + 2.0) * 0.08 - 0.15 * reassure;
  // mulut: membuka mengikuti track bicara
  refs.octoMouthG.scale.set(1 + 0.4 * octoM, 0.4 + 1.6 * octoM, 0.9);
  applyBlink(refs.octoEyeL, refs.octoEyeR, f, 95, 130);
  // delapan lengan: bergelombang pelan terus (follow-through), merentang
  // saat menjaga (1), satu lengan melambai tenang (3), lengan sisi kiri
  // menjangkau dan melilit Bintang Laut (4–5)
  refs.octoArms.forEach((arm, i) => {
    const a = arm.userData.a as number;
    const ph = arm.userData.phase as number;
    const leftness = Math.max(0, -Math.cos(a)); // 1 = lengan sisi kiri
    const wave = Math.sin(f * 0.05 + ph) * 0.08;
    const phi = 0.25 + wave + 0.3 * guard + wrap * leftness * 0.85;
    arm.rotation.z = phi * Math.cos(a) + 0.4 * reassure * Math.sin(f * 0.18) * (i === 2 ? 1 : 0);
    arm.rotation.x = -phi * Math.sin(a);
    arm.rotation.y = 0.1 * Math.sin(f * 0.07 + ph);
    const tip = refs.octoArmTips[i];
    const curl = 0.25 + 0.15 * Math.sin(f * 0.06 + ph) + wrap * (0.3 + 0.6 * leftness);
    tip.rotation.z = curl * Math.cos(a);
    tip.rotation.x = -curl * Math.sin(a);
  });

  // ---- karang berguncang saat ombak menghantam ------------------------------
  refs.rockG.rotation.z = 0.03 * shake * Math.sin(f * 0.7) + Math.sin(f * 0.03) * 0.005;

  // ---- ombak di permukaan --------------------------------------------------
  // bergulung pelan; menghantam turun saat line 2, mereda di penutup
  refs.waveG.position.y = 5.1 + Math.sin(f * 0.03) * 0.15 - 0.9 * surge + 0.2 * sstep(L(5).f0, L(5).f0 + 60, f);
  refs.waveBalls.forEach((ball, i) => {
    const ph = ball.userData.phase as number;
    ball.scale.y = 1 + 0.15 * Math.sin(f * 0.06 + ph) + 0.5 * surge;
    ball.position.x = -6.4 + i * 1.6 + Math.sin(f * 0.02 + ph) * 0.2;
  });
  // cahaya matahari meredup sesaat saat ombak besar menutupi permukaan
  refs.rays.forEach((ray) => {
    (ray.material as THREE.MeshBasicMaterial).opacity = 0.07 - 0.04 * surge;
  });

  // ---- rumput laut bergoyang (liar saat ombak) ------------------------------
  const wild = line === 2 ? 1 : 0.3;
  refs.seaweed.forEach((b) => {
    const ph = b.userData.phase as number;
    b.rotation.z = Math.sin(f * 0.05 * (line === 2 ? 2.2 : 1) + ph) * 0.16 * wild;
  });

  // ---- gelembung naik (loop, murni fungsi frame) ----------------------------
  refs.bubblesG.children.forEach((c, i) => {
    const speed = 0.012 + (i % 4) * 0.004;
    const y = -2.0 + (((f * speed + i * 0.53) % 1) * 5.2);
    c.position.set(-3.5 + (i % 6) * 1.3 + Math.sin(f * 0.02 + i) * 0.25, y, -0.5 + (i % 3) * 0.6);
    c.scale.setScalar(0.6 + ((i * 0.37) % 1) * 0.7);
  });

  // ---- semburan gelembung saat ombak menghantam Bintang Laut -----------------
  const burstStart = L(2).f0 + 30;
  const burstEnd = L(2).f0 + 120;
  refs.burstG.visible = f >= burstStart && f <= burstEnd;
  if (refs.burstG.visible) {
    const t = clamp01((f - burstStart) / 60);
    refs.burstG.children.forEach((c, i) => {
      const a = (i / 10) * Math.PI * 2;
      c.position.set(
        -2.2 + Math.cos(a) * t * 1.3,
        0.1 + Math.sin(a) * t * 1.0 + t * 0.5,
        1.0 + (i % 3) * 0.2,
      );
      c.scale.setScalar(0.5 + t * 0.8);
    });
  }

  // ---- plankton hanyut mengikuti arus (lebih cepat saat ombak) ---------------
  refs.planktonG.children.forEach((c, i) => {
    const sp = line === 2 ? 0.05 : 0.02;
    c.position.set(
      -5.5 + ((f * sp + i * 0.83) % 11),
      -1.6 + (i % 7) * 0.5 + Math.sin(f * 0.015 + i) * 0.2,
      -1 + (i % 3) * 0.8,
    );
  });

  pulseSparkles(refs.sparkles, f, line === 5 && f >= L(5).f1 - 80);

  // ---- kamera: bingkai dari rentang sebenarnya ------------------------------
  const starL = star.x - 1.35, starR = star.x + 1.35;
  const octoL = octo.x - 1.5, octoR = octo.x + 1.5;
  const left = Math.min(starL, octoL);
  const right = Math.max(starR, octoR);
  const { mid: midX, z } = frameExtent(left, right, 1.0, 12.5, 19);
  // puncak bingkai: ombak di permukaan; bawah: pasir
  const topY = Math.max(4.0, octo.y + hoverBob + 1.8, star.y + 1.2);
  const bottomY = -2.2;
  const midY = (topY + bottomY) / 2 - 0.1;
  camera.position.set(midX * 0.95, midY + 0.35 + Math.sin(f * 0.016) * 0.05, z);
  camera.lookAt(midX * 0.97, midY - 0.3, 0);
}
