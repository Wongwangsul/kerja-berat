import * as THREE from "three";
import { UdangRefs } from "./world";
import {
  sstep, clamp01, lerp, keyLerp, lineAt, mouthVal, applyBlink,
  pulseSparkles, frameExtent,
} from "../../shared/kit";
import timing from "./timing.json";

const LINES = timing.lines;
const MOUTH = timing.mouth as unknown as Record<string, number[]>;
const FRAMES = timing.frames;
const L = (i: number) => LINES[i];

// Beats (6 giliran, dari NASKAH.md — semua batas keyframe diturunkan
// dari LINES supaya tabel ikut bergeser bila timing.json asli menggantikannya):
//  0  establishing — terumbu karang pagi; udang kecil di celah karang
//     mengangkat capit bangga; anjing laut di samping menengadah
//  1  anjing laut menyorong sisa makanan dengan moncong; udang menyapu
//     celah dengan capit
//  2  arus datang — sisa makanan terdorong menutup celah karang;
//     udang mundur kaget
//  3  udang diam gelisah di depan celah tertutup; anjing laut mendekat,
//     memberi isyarat tenang
//  4  udang menengadah ke arah anjing laut; di kejauhan, kawanan ikan
//     kecil mendekat pulang
//  5  anjing laut menahan arus dengan tubuhnya, udang menyapu dari balik
//     karang — karang berkilau bersih; keduanya berdampingan

// ATURAN KERAS (pelajaran 25-26 Nov): arah hadap SELALU searah gerak —
// setiap perubahan arah PUTAR DI TEMPAT dulu, baru bergerak; tokoh yang
// berbicara menghadap kamera/penonton (ry -pi/4 = 3/4 ke kamera), tidak
// pernah membelakangi kamera. Udang dan anjing laut menghadap +x pada ry=0
// (moncong di +x); hadap kiri-depan (3/4 kamera) = ry -3pi/4.

export function poseFrame(frame: number, refs: UdangRefs, camera: THREE.PerspectiveCamera) {
  const f = frame;
  const line = lineAt(LINES, f);
  const shrM = mouthVal(MOUTH, "shrimp", f);
  const sealM = mouthVal(MOUTH, "sealion", f);

  // ---- key tables (diturunkan dari LINES) --------------------------------
  const SHR_KEYS = [
    { f: 0, x: -1.9, y: -1.15, z: 1.4, ry: -Math.PI / 4 },
    { f: L(1).f0, x: -1.9, y: -1.15, z: 1.4, ry: -Math.PI / 4 },
    { f: L(1).f0 + 40, x: -0.7, y: -1.15, z: 1.35, ry: -0.3 },   // menyapu di celah
    { f: L(2).f0, x: -0.7, y: -1.15, z: 1.35, ry: -0.3 },
    { f: L(2).f0 + 45, x: -1.7, y: -0.95, z: 1.4, ry: -Math.PI / 4 }, // mundur kaget
    { f: L(3).f0, x: -1.2, y: -1.15, z: 1.4, ry: -Math.PI / 4 },   // gelisah di depan celah
    { f: L(4).f0, x: -1.1, y: -1.1, z: 1.4, ry: -Math.PI / 4 },
    { f: L(5).f0, x: -1.1, y: -1.1, z: 1.4, ry: -Math.PI / 4 },
    { f: L(5).f0 + 45, x: -0.2, y: -1.2, z: 1.5, ry: -0.15 },      // menyapu dari balik karang
    { f: L(5).f1 - 60, x: -0.2, y: -1.2, z: 1.5, ry: -0.15 },
    { f: L(5).f1 - 45, x: -0.2, y: -1.2, z: 1.5, ry: -3 * Math.PI / 4 }, // putar di tempat
    { f: L(5).f1 - 20, x: -0.9, y: -1.15, z: 1.4, ry: -3 * Math.PI / 4 }, // kembali ke depan
    { f: FRAMES, x: -0.9, y: -1.15, z: 1.4, ry: -Math.PI / 4 },    // penutup: hadap kamera
  ];
  const SEAL_KEYS = [
    { f: 0, x: 2.3, y: 0.35, z: -0.4, ry: -3 * Math.PI / 4 },
    { f: L(1).f0, x: 2.3, y: 0.35, z: -0.4, ry: -3 * Math.PI / 4 },
    { f: L(1).f0 + 35, x: 2.3, y: 0.35, z: -0.4, ry: -2.9 },       // putar di tempat -> hadap karang
    { f: L(1).f0 + 80, x: 2.9, y: -0.35, z: -0.1, ry: -2.9 },      // menyorong sisa makanan
    { f: L(2).f0, x: 2.9, y: -0.35, z: -0.1, ry: -2.9 },
    { f: L(2).f0 + 40, x: 3.1, y: -0.1, z: -0.2, ry: -2.7 },       // tertahan arus, menarik diri
    { f: L(3).f0, x: 2.2, y: -0.15, z: 0.3, ry: -2.9 },            // mendekat menenangkan
    { f: L(4).f0, x: 2.2, y: -0.15, z: 0.3, ry: -2.9 },
    { f: L(5).f0, x: 2.2, y: -0.15, z: 0.3, ry: -2.9 },
    { f: L(5).f0 + 30, x: 2.2, y: -0.15, z: 0.3, ry: -0.6 },       // putar di tempat -> hadap arus
    { f: L(5).f0 + 70, x: 2.6, y: -0.5, z: 0.0, ry: -0.5 },        // menahan arus dengan tubuh
    { f: L(5).f1 - 60, x: 2.6, y: -0.5, z: 0.0, ry: -0.5 },
    { f: L(5).f1 - 30, x: 1.8, y: -0.4, z: 0.2, ry: -Math.PI / 4 },
    { f: FRAMES, x: 1.8, y: -0.4, z: 0.2, ry: -Math.PI / 4 },      // penutup: hadap kamera
  ];

  // ---- udang ---------------------------------------------------------------
  const shr = keyLerp(SHR_KEYS, f);
  // sapuan capit: cepat bergantian saat menyapu (line 1 dan 5)
  const sweep1 = sstep(L(1).f0 + 40, L(1).f0 + 60, f) * (1 - sstep(L(2).f0, L(2).f0 + 20, f));
  const sweep5 = sstep(L(5).f0 + 45, L(5).f0 + 65, f) * (1 - sstep(L(5).f1 - 60, L(5).f1 - 40, f));
  const sweep = Math.max(sweep1, sweep5);
  // bangga (line 0): capit terangkat; kaget (line 2): capit terangkat + tubuh mundur
  const proud = sstep(0, 25, f) * (1 - sstep(L(1).f0, L(1).f0 + 25, f));
  const startle = sstep(L(2).f0 + 20, L(2).f0 + 45, f) * (1 - sstep(L(2).f0 + 70, L(2).f0 + 100, f));
  // gelisah (line 3): capit meremas kecil; menengadah (line 4)
  const anxious = sstep(L(3).f0 + 10, L(3).f0 + 40, f) * (1 - sstep(L(3).f1 - 20, L(3).f1, f));
  const lookUp = sstep(L(4).f0 + 10, L(4).f0 + 40, f) * (1 - sstep(L(5).f0, L(5).f0 + 30, f));
  const happy = sstep(L(5).f1 - 60, L(5).f1 - 30, f);
  const bob = Math.sin(f * 0.18) * 0.04;
  // lompat kaget kecil saat arus menutup celah
  const jumpU = clamp01((f - (L(2).f0 + 25)) / 12) * (1 - clamp01((f - (L(2).f0 + 37)) / 18));
  const jumpY = Math.sin(jumpU * Math.PI) * 0.35;

  refs.shrimp.position.set(shr.x, shr.y + bob + jumpY, shr.z);
  refs.shrimp.rotation.y = shr.ry;
  // badan: denyut melengkung halus + squash saat kaget + stretch saat menyapu
  refs.shrimpBodyG.rotation.z = Math.sin(f * 0.15) * 0.03 + 0.12 * startle - 0.06 * anxious;
  refs.shrimpBodyG.position.y = Math.sin(f * 0.12) * 0.02;
  refs.shrimpBodyG.scale.set(
    1 + 0.06 * sweep - 0.05 * startle,
    1 - 0.04 * sweep + 0.04 * startle,
    1,
  );
  // kipas ekor: follow-through — mengibas mengikuti gerak badan
  refs.shrimpTailG.rotation.y = Math.sin(f * 0.4) * 0.3 + 0.3 * sweep * Math.sin(f * 0.5);
  refs.shrimpTailG.rotation.z = 0.15 * startle;
  // capit: bangga terangkat (0), menyapu bergantian (1, 5), meremas gelisah (3)
  const wave = Math.sin(f * 0.55) * 0.3 * sweep;
  const fidget = Math.sin(f * 0.3) * 0.12 * anxious;
  refs.shrimpClawL.rotation.z = -0.9 * proud - 0.9 * startle - 0.4 * anxious + wave + fidget - 0.3 * happy;
  refs.shrimpClawR.rotation.z = -0.9 * proud - 0.9 * startle - 0.4 * anxious - wave - fidget - 0.3 * happy;
  // antena: menyapu halus, menyentak saat kaget (follow-through)
  refs.shrimpAntL.rotation.z = Math.sin(f * 0.1) * 0.06 + 0.25 * startle + 0.1 * sweep * Math.sin(f * 0.5);
  refs.shrimpAntR.rotation.z = -Math.sin(f * 0.1) * 0.06 - 0.25 * startle - 0.1 * sweep * Math.sin(f * 0.5);
  // kepala: menengadah ke anjing laut (4), mengangguk saat bicara
  refs.shrimpHeadG.rotation.z = 0.28 * lookUp - 0.15 * anxious + 0.15 * proud
    + Math.sin(f * 0.5) * 0.05 * shrM + Math.sin(f * 0.05) * 0.02;
  refs.shrimpJawG.rotation.z = -shrM * 0.5;
  applyBlink(refs.shrimpEyeL, refs.shrimpEyeR, f, 95, 130);

  // ---- anjing laut ----------------------------------------------------------
  const seal = keyLerp(SEAL_KEYS, f);
  // menyorong (line 1): moncong mendorong ke bawah; menahan arus (line 5):
  // badan merunduk, sirip merentang
  const push = sstep(L(1).f0 + 80, L(1).f0 + 110, f) * (1 - sstep(L(2).f0, L(2).f0 + 25, f));
  const block = sstep(L(5).f0 + 70, L(5).f0 + 100, f) * (1 - sstep(L(5).f1 - 60, L(5).f1 - 30, f));
  // menenangkan (line 3): sirip depan terangkat memberi isyarat
  const calm = sstep(L(3).f0 + 10, L(3).f0 + 40, f) * (1 - sstep(L(3).f1 - 20, L(3).f1, f));
  // antisipasi: squash sesaat sebelum bergerak menahan arus
  const antic = sstep(L(5).f0 + 30, L(5).f0 + 55, f) * (1 - sstep(L(5).f0 + 70, L(5).f0 + 90, f));
  const swim = Math.sin(f * 0.09);
  const kick = Math.sin(f * 0.35);

  refs.sealion.position.set(seal.x, seal.y + Math.sin(f * 0.07) * 0.05, seal.z);
  refs.sealion.rotation.y = seal.ry;
  // badan: undulasi renang + merunduk saat menyorong/menahan + squash antisipasi
  refs.sealBodyG.rotation.z = swim * 0.04 - 0.22 * push - 0.18 * block + 0.08 * calm;
  refs.sealBodyG.rotation.x = 0.12 * block;
  refs.sealBodyG.position.y = Math.sin(f * 0.07) * 0.04;
  refs.sealBodyG.scale.set(
    1 + 0.05 * antic + 0.04 * block,
    1 - 0.04 * antic - 0.03 * block,
    1,
  );
  // sirip depan: mendayung pelan; terangkat saat menenangkan; merentang saat menahan arus
  refs.sealFlipL.rotation.x = 0.1 + Math.sin(f * 0.08) * 0.08 + 0.5 * calm + 0.45 * block;
  refs.sealFlipR.rotation.x = -0.1 - Math.sin(f * 0.08) * 0.08 - 0.5 * calm - 0.45 * block;
  refs.sealFlipL.rotation.z = 0.1 * push;
  refs.sealFlipR.rotation.z = -0.1 * push;
  // sirip belakang: follow-through — menggunting berirama saat berenang,
  // merentang lebar saat menahan arus
  refs.sealHindL.rotation.x = kick * 0.18 + 0.5 * block;
  refs.sealHindR.rotation.x = -kick * 0.18 - 0.5 * block;
  refs.sealHindL.rotation.y = 0.15 * block;
  refs.sealHindR.rotation.y = -0.15 * block;
  // ekor: menyusul gerak badan
  refs.sealTailG.rotation.y = Math.sin(f * 0.09 - 0.9) * 0.2;
  // telinga: tegak saat waspada (line 2), rileks di penutup
  refs.sealEarL.rotation.x = -0.2 * startle;
  refs.sealEarR.rotation.x = 0.2 * startle;
  // rahang + kepala: mengangguk saat bicara; menunduk saat menyorong
  refs.sealJawG.rotation.z = -sealM * 0.4;
  refs.sealHeadG.rotation.z = Math.sin(f * 0.45) * 0.03 * sealM
    - 0.28 * push + 0.15 * calm - 0.1 * block;
  applyBlink(refs.sealEyeL, refs.sealEyeR, f, 60, 140);

  // ---- sisa makanan + sumbatan ----------------------------------------------
  // line 1: remah bergoyang saat disapu/disorong
  // line 2: arus mendorong remah ke tengah celah, lalu hilang ditelan sumbatan
  const crumbPush = sstep(L(2).f0, L(2).f0 + 60, f);
  const clogGrow = sstep(L(2).f0 + 30, L(2).f0 + 90, f);
  const clogClear = 1 - sstep(L(5).f0 + 60, L(5).f0 + 120, f);
  const clogScale = Math.max(0.001, clogGrow * clogClear);
  refs.clogG.scale.setScalar(clogScale);
  refs.clogG.rotation.z = Math.sin(f * 0.05) * 0.03 * clogScale;
  const debrisScale = Math.max(0.001, 1 - clogGrow);
  refs.debrisG.children.forEach((c, i) => {
    const hx = (c as THREE.Mesh).userData.hx as number;
    const hy = (c as THREE.Mesh).userData.hy as number;
    const hz = (c as THREE.Mesh).userData.hz as number;
    const jig = Math.sin(f * 0.4 + i * 1.7) * 0.03 * sweep1;
    const px = lerp(hx, -0.05 + (i % 3 - 1) * 0.18, crumbPush);
    const py = lerp(hy, -1.2 + (i % 2) * 0.08, crumbPush);
    const pz = lerp(hz, 0.55 + (i % 2) * 0.1, crumbPush);
    c.position.set(px + jig, py, pz);
    c.scale.setScalar(debrisScale);
  });

  // ---- arus: garis-garis pucat mengalir dari kanan ke kiri ------------------
  // line 2: arus penuh mendorong remah; line 5: arus tertahan di tubuh
  // anjing laut (garis berhenti di x ~1.9, tidak pernah melewatinya)
  const cur2 = sstep(L(2).f0, L(2).f0 + 30, f) * (1 - sstep(L(2).f1 - 20, L(2).f1, f));
  const cur5 = sstep(L(5).f0 + 40, L(5).f0 + 70, f) * (1 - sstep(L(5).f1 - 70, L(5).f1 - 40, f));
  const curAmt = Math.max(cur2, cur5);
  refs.currentG.visible = curAmt > 0.01;
  if (refs.currentG.visible) {
    const stopX = cur5 > cur2 ? 4.0 : -0.6; // tertahan di moncong anjing laut (5) / lewat celah (2)
    const startX = cur5 > cur2 ? 5.4 : 3.6;
    refs.currentG.children.forEach((c) => {
      const lane = (c as THREE.Mesh).userData.lane as number;
      const u = ((f * 0.045 + lane * 0.37) % 1);
      const x = lerp(startX, stopX, u);
      const y = -0.9 + lane * 0.35 + Math.sin(f * 0.06 + lane * 2.1) * 0.08;
      c.position.set(x, y, 0.3 + (lane % 3) * 0.3);
      const sc = 0.6 + 0.4 * Math.sin(f * 0.1 + lane);
      c.scale.set(3.2 * sc * curAmt, 0.55 * curAmt, 0.55 * curAmt);
    });
  }

  // ---- kawanan ikan kecil pulang (line 4) ------------------------------------
  const fishOn = sstep(L(4).f0, L(4).f0 + 40, f);
  const fishFade = 1 - sstep(L(5).f1 - 30, L(5).f1, f) * 0; // tetap terlihat sampai akhir
  refs.fishG.visible = fishOn > 0.01;
  let fishX = 4.6;
  if (refs.fishG.visible) {
    // berenang mendekat dari kanan jauh ke dekat karang, lalu bertahan
    const approach = sstep(L(4).f0, L(5).f0 + 60, f);
    fishX = lerp(4.6, 3.1, approach);
    refs.fishG.children.forEach((fg, i) => {
      const ph = fg.userData.phase as number;
      const wig = Math.sin(f * 0.3 + ph) * 0.12;
      fg.position.x = fishX + (i % 3) * 0.5 + Math.sin(f * 0.05 + ph) * 0.08;
      fg.position.y = 0.9 + Math.floor(i / 3) * 0.45 + wig * 0.4;
      fg.rotation.y = Math.PI + Math.sin(f * 0.08 + ph) * 0.08; // hadap kiri (pulang)
      fg.rotation.z = Math.sin(f * 0.15 + ph) * 0.06;
    });
  }
  void fishFade;

  // ---- gelembung ambien naik (loop, murni fungsi frame) ----------------------
  refs.bubblesG.children.forEach((c, i) => {
    const speed = 0.012 + (i % 4) * 0.004;
    const y = -2.0 + (((f * speed + i * 0.53) % 1) * 5.2);
    c.position.set(-3.5 + (i % 6) * 1.3 + Math.sin(f * 0.02 + i) * 0.25, y, -0.5 + (i % 3) * 0.6);
    c.scale.setScalar(0.6 + ((i * 0.37) % 1) * 0.7);
  });

  // ---- rumput laut bergoyang --------------------------------------------------
  refs.seaweed.forEach((b) => {
    const ph = b.userData.phase as number;
    b.rotation.z = Math.sin(f * 0.05 + ph) * 0.14;
  });

  // ---- cahaya menembus air: meredup saat arus menutup celah (line 2-4),
  // pulih terang saat karang bersih (line 5)
  const dim = 1 - 0.35 * sstep(L(2).f0, L(2).f0 + 40, f) * (1 - sstep(L(5).f0, L(5).f0 + 60, f));
  const bright = 0.03 * sstep(L(5).f0 + 60, L(5).f0 + 120, f);
  refs.rays.forEach((r) => {
    ((r as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.07 * dim + bright;
    r.rotation.z = 0.25 + Math.sin(f * 0.02) * 0.02;
  });

  pulseSparkles(refs.sparkles, f, f >= L(5).f0 + 60); // kilau bertahan sampai penutup

  // ---- kamera: bingkai dari rentang sebenarnya --------------------------------
  // udang skala 2.0: kepala +1.1, ekor -1.1 relatif akar (sepanjang arah hadap)
  // anjing laut skala 0.85: moncong +2.05, ekor -2.05 relatif akar
  const shrHeadX = shr.x + 1.1 * Math.cos(shr.ry);
  const shrTailX = shr.x - 1.1 * Math.cos(shr.ry);
  const sealHeadX = seal.x + 2.05 * Math.cos(seal.ry);
  const sealTailX = seal.x - 2.05 * Math.cos(seal.ry);
  let left = Math.min(shrHeadX, shrTailX, sealHeadX, sealTailX);
  let right = Math.max(shrHeadX, shrTailX, sealHeadX, sealTailX);
  // line 4: kawanan ikan masuk bingkai (kanan jauh)
  const toFish = sstep(L(4).f0, L(4).f0 + 50, f) * (1 - sstep(L(5).f0 + 60, L(5).f0 + 110, f));
  right = lerp(right, Math.max(right, fishX + 1.6), toFish);
  const { mid: midX, z } = frameExtent(left, right, 1.6);
  const midY = (shr.y + seal.y) / 2 + 0.15;
  camera.position.set(midX * 0.9, midY + 0.55 + Math.sin(f * 0.015) * 0.05, z);
  camera.lookAt(midX * 0.92, midY + 0.05, 0);
}
