import * as THREE from "three";
import { KepitingRefs } from "./world";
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
// dari LINES supaya tabel ikut bergeser bila timing.json berubah):
//  0  kepiting berjalan menyamping dari kiri, bangga menunjukkan kakinya
//     yang menekuk; ikan terbang melayang mengintai dari atas ombak
//  1  ikan terbang menukik mendekat, mengajak bagi tugas; kepiting
//     berhenti, menengadah
//  2  kepiting berjalan lagi — pasir longsor, lubang melebar di depannya;
//     kepiting kaget mundur
//  3  ikan terbang melayang rendah menenangkan; kepiting gelisah meremas
//     capit, jalan sendiri memang cepat tapi tertutup
//  4  kepiting menengadah khawatir ke ombak yang membesar (air pasang
//     mendekat); ikan terbang naik mengintai dari atas
//  5  ikan terbang menandai jalur aman — titik kilau menyala satu demi
//     satu — kepiting mengikuti kilau sisiknya memutar lubang, sampai
//     tepat waktu; penutup berdampingan

// ATURAN KERAS (pelajaran 25-26 Nov): arah hadap SELALU searah gerak —
// setiap perubahan arah PUTAR DI TEMPAT dulu, baru bergerak; tokoh yang
// berbicara menghadap kamera/penonton, tidak pernah membelakangi kamera.
// Kepiting berjalan MENYAMPING: menghadap kamera (ry=-pi/2, depan +x
// lokal mengarah ke kamera +z) sambil bergeser di sumbu x — persis cara
// kepiting berjalan. Ikan terbang menghadap +x pada ry=0 (terbang ke
// kanan) dan ry=pi (terbang ke kiri), kepala menoleh ke kamera saat bicara.

export function poseFrame(frame: number, refs: KepitingRefs, camera: THREE.PerspectiveCamera) {
  const f = frame;
  const line = lineAt(LINES, f);
  const crabM = mouthVal(MOUTH, "crab", f);
  const fishM = mouthVal(MOUTH, "flyingfish", f);

  // ---- key tables (diturunkan dari LINES) --------------------------------
  const CRAB_KEYS = [
    { f: 0, x: -2.7, y: -1.5, z: 1.0, ry: -Math.PI / 2 },
    { f: L(0).f1, x: -1.5, y: -1.5, z: 1.0, ry: -Math.PI / 2 },   // menyamping ke kanan
    { f: L(1).f0, x: -1.5, y: -1.5, z: 1.0, ry: -Math.PI / 2 },
    { f: L(1).f1, x: -1.2, y: -1.5, z: 1.05, ry: -Math.PI / 2 },  // merapat sedikit
    { f: L(2).f0, x: -1.2, y: -1.5, z: 1.05, ry: -Math.PI / 2 },
    { f: L(2).f0 + 50, x: -0.6, y: -1.5, z: 1.05, ry: -Math.PI / 2 }, // maju ke lubang
    { f: L(2).f1, x: -1.6, y: -1.5, z: 1.05, ry: -Math.PI / 2 },   // kaget mundur
    { f: L(3).f0, x: -1.6, y: -1.5, z: 1.05, ry: -Math.PI / 2 },
    { f: L(3).f1, x: -1.45, y: -1.5, z: 1.05, ry: -Math.PI / 2 },
    { f: L(4).f0, x: -1.45, y: -1.5, z: 1.05, ry: -Math.PI / 2 },
    { f: L(4).f1, x: -1.3, y: -1.5, z: 1.1, ry: -Math.PI / 2 },
    { f: L(5).f0, x: -1.3, y: -1.5, z: 1.1, ry: -Math.PI / 2 },
    { f: L(5).f0 + 60, x: -1.0, y: -1.5, z: 1.3, ry: -Math.PI / 2 }, // mulai ikut penanda
    { f: L(5).f0 + 130, x: -0.3, y: -1.5, z: 1.35, ry: -Math.PI / 2 },
    { f: L(5).f0 + 190, x: 0.45, y: -1.5, z: 1.35, ry: -Math.PI / 2 }, // memutar lubang
    { f: L(5).f1 - 60, x: 1.95, y: -1.5, z: 1.2, ry: -Math.PI / 2 },   // sampai
    { f: FRAMES, x: 2.35, y: -1.5, z: 1.1, ry: -Math.PI / 2 },     // penutup: hadap kamera
  ];
  const FISH_KEYS = [
    { f: 0, x: 2.6, y: 2.3, z: 0.5, ry: Math.PI },                 // melayang dari kanan
    { f: L(0).f1, x: 1.2, y: 2.1, z: 0.5, ry: Math.PI },          // mengintai ke kiri
    { f: L(1).f0, x: 1.2, y: 2.1, z: 0.5, ry: Math.PI },
    { f: L(1).f0 + 60, x: 0.2, y: 1.6, z: 0.6, ry: Math.PI },     // menukik mendekat
    { f: L(1).f1, x: -0.6, y: 1.9, z: 0.5, ry: Math.PI },
    { f: L(2).f0, x: -0.6, y: 1.9, z: 0.5, ry: Math.PI },
    { f: L(2).f1, x: -1.2, y: 2.2, z: 0.5, ry: Math.PI },         // naik mengawasi longsor
    { f: L(3).f0, x: -1.2, y: 2.2, z: 0.5, ry: Math.PI },
    { f: L(3).f0 + 50, x: -0.4, y: 1.7, z: 0.6, ry: Math.PI },    // melayang rendah menenangkan
    { f: L(3).f1, x: -0.4, y: 1.7, z: 0.6, ry: Math.PI },
    { f: L(4).f0, x: -0.4, y: 1.7, z: 0.6, ry: Math.PI },
    { f: L(4).f0 + 45, x: -0.4, y: 2.2, z: 0.5, ry: 0 },          // PUTAR DI TEMPAT -> hadap kanan
    { f: L(4).f1, x: 0.8, y: 2.6, z: 0.5, ry: 0 },                // naik mengintai ke kanan
    { f: L(5).f0, x: 0.8, y: 2.6, z: 0.5, ry: 0 },
    { f: L(5).f0 + 60, x: -0.5, y: 1.5, z: 0.6, ry: Math.PI },    // menukik ke penanda pertama
    { f: L(5).f0 + 130, x: 0.45, y: 1.6, z: 0.6, ry: 0 },         // putar -> ikut jalur ke kanan
    { f: L(5).f0 + 190, x: 1.2, y: 1.6, z: 0.6, ry: 0 },
    { f: L(5).f1 - 60, x: 1.6, y: 2.0, z: 0.5, ry: 0 },           // sampai di atas kepiting
    { f: FRAMES, x: 1.8, y: 2.0, z: 0.5, ry: 0 },                 // penutup berdampingan
  ];

  // ---- kepiting --------------------------------------------------------------
  const cr = keyLerp(CRAB_KEYS, f);
  // berjalan menyamping: giliran 0 (maju), 2 (maju lalu mundur kaget), 5 (ikut penanda)
  const walk0 = sstep(L(0).f0 + 10, L(0).f0 + 40, f) * (1 - sstep(L(0).f1 - 30, L(0).f1, f));
  const walk2a = sstep(L(2).f0 + 5, L(2).f0 + 35, f) * (1 - sstep(L(2).f0 + 50, L(2).f0 + 70, f));
  const walk5 = sstep(L(5).f0 + 55, L(5).f0 + 85, f) * (1 - sstep(L(5).f1 - 70, L(5).f1 - 40, f));
  const walking = Math.max(walk0, walk2a, walk5);
  // bangga (line 0): capit terangkat; kaget (line 2): capit terangkat + lompat
  const proud = sstep(0, 25, f) * (1 - sstep(L(1).f0, L(1).f0 + 25, f));
  const startle = sstep(L(2).f0 + 55, L(2).f0 + 80, f) * (1 - sstep(L(2).f0 + 105, L(2).f0 + 135, f));
  // gelisah (line 3): capit meremas kecil; menengadah (line 4)
  const anxious = sstep(L(3).f0 + 10, L(3).f0 + 40, f) * (1 - sstep(L(3).f1 - 20, L(3).f1, f));
  const lookUp = sstep(L(4).f0 + 10, L(4).f0 + 40, f) * (1 - sstep(L(5).f0, L(5).f0 + 30, f));
  const happy = sstep(L(5).f1 - 60, L(5).f1 - 30, f);
  // antisipasi: squash sesaat sebelum berangkat ikut penanda (line 5)
  const antic = sstep(L(5).f0 + 25, L(5).f0 + 50, f) * (1 - sstep(L(5).f0 + 60, L(5).f0 + 80, f));
  // lompat kaget kecil saat pasir longsor menutup jalan
  const jumpU = clamp01((f - (L(2).f0 + 55)) / 12) * (1 - clamp01((f - (L(2).f0 + 67)) / 18));
  const jumpY = Math.sin(jumpU * Math.PI) * 0.3;
  const scuttle = Math.sin(f * 0.55) * walking; // goyangan langkah menyamping

  refs.crab.position.set(cr.x, cr.y + jumpY + Math.abs(scuttle) * 0.03, cr.z);
  refs.crab.rotation.y = cr.ry;
  // badan: denyut halus + squash antisipasi/kaget + goyang menyamping
  refs.crabBodyG.rotation.z = Math.sin(f * 0.12) * 0.02 + 0.1 * startle - 0.05 * anxious + scuttle * 0.05;
  refs.crabBodyG.rotation.x = scuttle * 0.04;
  refs.crabBodyG.position.y = Math.sin(f * 0.12) * 0.02;
  refs.crabBodyG.scale.set(
    1 + 0.05 * antic + 0.04 * walking,
    1 - 0.04 * antic - 0.03 * walking + 0.05 * startle,
    1,
  );
  // kaki: melangkah bergantian saat berjalan (follow-through kaki menyusul badan)
  refs.crabLegL.rotation.x = scuttle * 0.25;
  refs.crabLegR.rotation.x = -scuttle * 0.25;
  refs.crabLegL.rotation.z = 0.08 * startle;
  refs.crabLegR.rotation.z = -0.08 * startle;
  // capit: bangga terangkat (0), meremas gelisah (3), mengayun saat berjalan
  const fidget = Math.sin(f * 0.3) * 0.12 * anxious;
  const swing = scuttle * 0.2;
  refs.crabClawL.rotation.z = -0.9 * proud - 0.9 * startle - 0.4 * anxious + fidget + swing - 0.3 * happy;
  refs.crabClawR.rotation.z = -0.9 * proud - 0.9 * startle - 0.4 * anxious - fidget - swing - 0.3 * happy;
  // mata bertangkai: menengadah ke ikan (4) via putaran badan; kedip di bawah
  // rahang + kepala: mengangguk saat bicara; menengadah (4)
  refs.crabJawG.rotation.z = -crabM * 0.45;
  refs.crabBodyG.rotation.y = 0.12 * lookUp + Math.sin(f * 0.5) * 0.04 * crabM;
  applyBlink(refs.crabEyeL, refs.crabEyeR, f, 95, 130);

  // ---- ikan terbang -----------------------------------------------------------
  const fi = keyLerp(FISH_KEYS, f);
  // menukik (line 1) dan menandai jalur (line 5): sayap mengepak;
  // melayang tenang (line 3): sayap terbentang stabil
  const swoop1 = sstep(L(1).f0 + 20, L(1).f0 + 60, f) * (1 - sstep(L(1).f1 - 30, L(1).f1, f));
  const swoop5 = sstep(L(5).f0 + 20, L(5).f0 + 60, f) * (1 - sstep(L(5).f0 + 90, L(5).f0 + 120, f));
  const flap = Math.max(swoop1, swoop5);
  const calm = sstep(L(3).f0 + 50, L(3).f0 + 90, f) * (1 - sstep(L(3).f1 - 20, L(3).f1, f));
  const scout = sstep(L(4).f0 + 45, L(4).f0 + 90, f) * (1 - sstep(L(5).f0, L(5).f0 + 30, f));
  const glide = Math.sin(f * 0.09);
  const flapWave = Math.sin(f * 0.45) * 0.35 * flap;

  refs.fish.position.set(fi.x, fi.y + Math.sin(f * 0.07) * 0.06, fi.z);
  refs.fish.rotation.y = fi.ry;
  // badan: undulasi melayang + merunduk saat menukik + regang saat mengintai
  refs.fishBodyG.rotation.z = glide * 0.03 - 0.18 * swoop1 - 0.12 * swoop5 + 0.08 * scout;
  refs.fishBodyG.rotation.x = 0.1 * swoop5;
  refs.fishBodyG.position.y = Math.sin(f * 0.07) * 0.04;
  refs.fishBodyG.scale.set(
    1 + 0.04 * scout,
    1 - 0.03 * scout,
    1,
  );
  // sayap: mengepak saat menukik, terbentang tenang saat menenangkan,
  // bergetar halus sepanjang video (tidak pernah membeku)
  refs.fishWingL.rotation.x = 0.12 + Math.sin(f * 0.08) * 0.06 + flapWave + 0.35 * calm - 0.15 * swoop5;
  refs.fishWingR.rotation.x = -0.12 - Math.sin(f * 0.08) * 0.06 - flapWave - 0.35 * calm + 0.15 * swoop5;
  refs.fishWingL.rotation.z = 0.1 * swoop1;
  refs.fishWingR.rotation.z = -0.1 * swoop1;
  // sirip punggung: follow-through — menyusul gerak badan
  refs.fishDorsalG.rotation.z = Math.sin(f * 0.09 - 0.7) * 0.12;
  // ekor: mengibas mengikuti gerak badan
  refs.fishTailG.rotation.y = Math.sin(f * 0.35) * 0.25 + 0.2 * flap * Math.sin(f * 0.5);
  refs.fishTailG.rotation.z = 0.12 * swoop1;
  // rahang + kepala: menoleh ke kamera saat bicara; menunduk saat menukik
  refs.fishJawG.rotation.z = -fishM * 0.4;
  refs.fishHeadG.rotation.y = -0.45 * Math.max(fishM, 0.15 * (line === 1 || line === 3 || line === 5 ? 1 : 0))
    + Math.sin(f * 0.45) * 0.03 * fishM;
  refs.fishHeadG.rotation.z = Math.sin(f * 0.45) * 0.03 * fishM - 0.2 * swoop1 + 0.12 * calm;
  applyBlink(refs.fishEyeL, refs.fishEyeR, f, 60, 140);

  // ---- lubang pasir melebar (line 2) -----------------------------------------
  const pitGrow = sstep(L(2).f0 + 20, L(2).f0 + 90, f);
  const pitScale = 1 + 0.45 * pitGrow;
  refs.pitG.scale.set(pitScale, 1 + 0.15 * pitGrow, pitScale);
  refs.pitG.rotation.z = Math.sin(f * 0.05) * 0.02 * pitGrow;

  // ---- pasir longsor menutup jalan (line 2) ----------------------------------
  const slideGrow = sstep(L(2).f0 + 30, L(2).f0 + 100, f);
  refs.slideG.scale.setScalar(Math.max(0.001, slideGrow));
  refs.slideG.position.y = -2.0 + Math.sin(f * 0.06) * 0.02 * slideGrow;

  // ---- penanda jalur aman menyala satu demi satu (line 5) --------------------
  refs.markerDots.forEach((d, i) => {
    const on = sstep(L(5).f0 + 30 + i * 35, L(5).f0 + 55 + i * 35, f);
    const pulse = 1 + 0.18 * Math.abs(Math.sin(f * 0.12 + i * 1.3)) * on;
    const s = Math.max(0.001, on) * pulse;
    d.scale.setScalar(s);
    const core = d.userData.core as THREE.Mesh | undefined;
    if (core) core.scale.setScalar(s);
  });

  // ---- ombak: bergoyang halus; membesar saat air pasang mendekat (line 4),
  // tenang kembali sesudah misi selesai (akhir line 5)
  const tide = sstep(L(4).f0, L(4).f0 + 50, f) * (1 - sstep(L(5).f0 + 120, L(5).f0 + 200, f));
  refs.wavesG.children.forEach((c) => {
    const baseY = (c as THREE.Mesh).userData.baseY as number | undefined;
    const ph = (c as THREE.Mesh).userData.phase as number | undefined;
    if (baseY === undefined) return; // garis permukaan: diam
    c.position.y = baseY + Math.sin(f * 0.05 + (ph ?? 0)) * (0.15 + 0.35 * tide);
  });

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

  // ---- cahaya menembus air: meredup saat longsor (line 2-4),
  // pulih terang saat jalur aman ditandai (line 5)
  const dim = 1 - 0.3 * sstep(L(2).f0, L(2).f0 + 40, f) * (1 - sstep(L(5).f0, L(5).f0 + 60, f));
  const bright = 0.03 * sstep(L(5).f0 + 60, L(5).f0 + 120, f);
  refs.rays.forEach((r) => {
    ((r as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.07 * dim + bright;
    r.rotation.z = 0.25 + Math.sin(f * 0.02) * 0.02;
  });

  pulseSparkles(refs.sparkles, f, f >= L(5).f0 + 60); // kilau bertahan sampai penutup

  // ---- kamera: bingkai dari rentang sebenarnya --------------------------------
  // kepiting skala 1.9: setengah lebar badan ~0.7 di sumbu x (menghadap kamera)
  // ikan skala 1.15: moncong +1.1, ekor -1.1 relatif akar (sepanjang arah hadap)
  const crHalf = 0.75;
  const fiHeadX = fi.x + 1.1 * Math.cos(fi.ry);
  const fiTailX = fi.x - 1.1 * Math.cos(fi.ry);
  const left = Math.min(cr.x - crHalf, fiHeadX, fiTailX);
  const right = Math.max(cr.x + crHalf, fiHeadX, fiTailX);
  const { mid: midX, z } = frameExtent(left, right, 1.6);
  const midY = (cr.y + fi.y) / 2 + 0.1;
  camera.position.set(midX * 0.9, midY + 0.55 + Math.sin(f * 0.015) * 0.05, z);
  camera.lookAt(midX * 0.92, midY + 0.05, 0);
}
