import * as THREE from "three";
import { BunglonRefs, MOUTH_POS, FLY_POS, TONGUE_MAX } from "./world";
import { sstep, lerp, clamp01, keyLerp, driftClouds, swayFlowers } from "../../shared/kit";
import timing from "./timing.json";

export interface Line { i: number; f0: number; f1: number }
export const LINES = (timing as { lines: Line[] }).lines;
export const TOTAL_FRAMES = (timing as { total: number }).total;

const seg = (i: number) => LINES[i];
const prog = (i: number, f: number) => {
  const l = seg(i);
  return clamp01((f - l.f0) / Math.max(1, l.f1 - l.f0));
};
const inSeg = (i: number, f: number) => f >= seg(i).f0 && f <= seg(i).f1;

// ---------------------------------------------------------------- kamera
type Cam = { px: number; py: number; pz: number; tx: number; ty: number; tz: number };
const CAMS: Cam[] = [
  { px: 0.2, py: 2.3, pz: 10.2, tx: 0.4, ty: 1.8, tz: 0 },   // sc1 hook — lebar
  { px: 0.6, py: 2.5, pz: 4.4, tx: -1.0, ty: 2.15, tz: 0 },  // sc2 — dekat kepala
  { px: 0.2, py: 2.3, pz: 10.2, tx: 0.4, ty: 1.8, tz: 0 },   // sc3 — lebar
  { px: 0, py: 2.3, pz: 9.0, tx: 0, ty: 2.1, tz: 0 },        // sc4 — papan diagram
  { px: -0.3, py: 2.2, pz: 9.4, tx: 0.6, ty: 2.0, tz: 0 },   // sc5 — sisi lebar
  { px: 0.4, py: 2.4, pz: 5.6, tx: 0.4, ty: 2.1, tz: 0 },    // sc6 — slow-mo (di-override tracking)
  { px: 2.2, py: 2.4, pz: 3.6, tx: 3.5, ty: 2.2, tz: 0 },    // sc7 — makro lalat
  { px: 0.7, py: 2.4, pz: 5.8, tx: -0.7, ty: 2.1, tz: 0 },   // sc8 — sedang ke mulut
  { px: 0.2, py: 2.3, pz: 11.0, tx: 0.2, ty: 1.8, tz: 0 },   // sc9 — lebar tenang
];
const camKeys: (Cam & { f: number })[] = [{ f: 0, ...CAMS[0] }];
for (let i = 1; i < CAMS.length; i++) {
  camKeys.push({ f: Math.max(0, seg(i).f0 - 18), ...CAMS[i - 1] });
  camKeys.push({ f: seg(i).f0 + 2, ...CAMS[i] });
}
camKeys.sort((a, b) => a.f - b.f);

// ---------------------------------------------------------------- pose
export function poseFrame(f: number, r: BunglonRefs, camera: THREE.PerspectiveCamera) {
  // suasana hidup selalu jalan
  driftClouds(r.clouds, f);
  swayFlowers(r.flowers, f);
  const breath = Math.sin(f * 0.05) * 0.008;
  r.bodyG.position.y = 0.52 + breath;
  r.tailG.rotation.z = Math.sin(f * 0.03) * 0.05;
  r.headG.rotation.set(0, 0, 0);
  r.jawG.rotation.z = 0;
  r.foldG.visible = false;
  r.diag.visible = false;
  r.cham.visible = true;
  r.flyG.visible = true;
  r.throat.scale.set(1.1, 0.8, 0.8);

  // keadaan bawaan lidah & lalat
  let ext = 0;             // 0..1 perpanjangan lidah
  let wrap = 0;            // bantalan membungkus mangsa
  let strand = 0;          // untaian lendir terlihat
  let streak = 0;          // garis kecepatan slow-mo
  let flyCaught = false;   // lalat menempel di bantalan
  let flyAlive = true;
  let flyLag = 0;          // lalat tertinggal sesaat saat tarikan awal (untaian lendir meregang)
  const flyBob = Math.sin(f * 0.11) * 0.07;
  r.flyG.position.set(FLY_POS.x, FLY_POS.y + flyBob, FLY_POS.z);
  r.flyG.rotation.set(0, 0, Math.sin(f * 0.07) * 0.08);
  const flutter = Math.sin(f * 2.4) * 0.5;
  r.wingL.rotation.x = flutter; r.wingR.rotation.x = -flutter;
  // mata memindai (bawaan)
  r.eyeL.rotation.y = Math.sin(f * 0.021) * 0.5;
  r.eyeR.rotation.y = Math.sin(f * 0.017 + 2.0) * 0.5;

  const aim = () => { // kedua mata mengunci ke depan (ke arah lalat)
    r.eyeL.rotation.y = lerp(r.eyeL.rotation.y, 0.55, 0.7);
    r.eyeR.rotation.y = lerp(r.eyeR.rotation.y, 0.55, 0.7);
  };
  const fireAt = (i: number, pAt: number, fireFrames: number) => {
    // kembalikan ext selama segmen i bila tembakan mulai pada progres pAt
    const l = seg(i);
    const fFire = l.f0 + (l.f1 - l.f0) * pAt;
    if (f < fFire) return 0;
    return clamp01((f - fFire) / fireFrames);
  };

  if (inSeg(0, f)) {
    // HOOK: diam... ZAP! tangkap, tarik, telan.
    const p = prog(0, f);
    if (p > 0.3) aim();
    const e = fireAt(0, 0.48, 5);
    const l = seg(0); const fFire = l.f0 + (l.f1 - l.f0) * 0.48;
    if (f >= fFire && f <= fFire + 26) { ext = e; wrap = e >= 1 ? 1 : 0; flyCaught = e >= 1; }
    else if (f > fFire + 26 && f <= fFire + 48) { const t = (f - (fFire + 26)) / 22; ext = 1 - t; flyCaught = true; wrap = 1 - t * 0.5; }
    else if (f > fFire + 48) {
      ext = 0; flyAlive = false;
      const chew = Math.abs(Math.sin((f - fFire - 48) * 0.5));
      r.jawG.rotation.z = -0.1 * chew * clamp01(1 - (f - fFire - 48) / 40);
      if (f > fFire + 70 && f < fFire + 86) { const g = Math.sin((f - fFire - 70) / 16 * Math.PI); r.throat.scale.set(1.1 + g * 0.25, 0.8 + g * 0.3, 0.8 + g * 0.25); }
    }
    if (p > 0.8) r.headG.rotation.y = -0.3 * sstep(0.8, 0.95, p); // menoleh ke penonton: "bagaimana mungkin?"
  }
  else if (inSeg(1, f)) {
    // TERLIPAT: rahang membuka, lipatan terlihat; lalu lidah dibentangkan perlahan.
    const p = prog(1, f);
    const open = sstep(0.04, 0.3, p) * (1 - sstep(0.36, 0.46, p));
    r.jawG.rotation.z = -0.78 * open;
    r.headG.rotation.z = -0.13 * open; // kepala menunduk: isi mulut menghadap kamera
    r.foldG.visible = open > 0.25;
    if (p >= 0.42 && p <= 0.95) {
      const t = sstep(0.42, 0.68, p) * (1 - sstep(0.82, 0.95, p));
      ext = t; flyAlive = false;
    }
  }
  else if (inSeg(2, f)) {
    // MASALAH OTOT: lidah "didorong" — hanya keluar sedikit dan melorot.
    const p = prog(2, f);
    if (p > 0.08 && p < 0.5) {
      const t = sstep(0.08, 0.3, p) * (1 - sstep(0.4, 0.5, p));
      ext = 0.24 * t;
      r.tongueG.rotation.z = -0.42 * t; // melorot lemas mencolok
      r.bodyG.position.x = Math.sin(f * 1.7) * 0.008 * t; // mengejan
      flyAlive = true;
    }
    if (p >= 0.52 && p < 0.66) r.headG.rotation.y = Math.sin((f - seg(2).f0) * 0.55) * 0.07; // geleng-geleng
  }
  else if (inSeg(3, f)) {
    // MEMUAT PEGAS: adegan diagram.
    r.diag.visible = true;
    r.cham.visible = false;
    r.flyG.visible = false;
    flyAlive = false;
    const p = prog(3, f);
    const load = sstep(0.08, 0.7, p);
    for (const m of [r.muscle1, r.muscle2]) m.scale.set(1 + load * 0.4, 1 - load * 0.26, 1 - load * 0.26);
    r.sheaths.forEach((s, i) => {
      s.scale.x = 1 + load * 0.3;
      const mat = s.material as THREE.MeshStandardMaterial;
      mat.opacity = 0.4 + load * 0.25;
      mat.color.set(["#f2a65a", "#ef8354", "#e86a8a"][i]).lerp(new THREE.Color("#ffb347"), load * 0.55);
    });
    r.diagPad.position.x = 1.35 + load * 0.55; // ikut terdorong selubung yang meregang
    if (p > 0.7) r.diag.position.x = Math.sin(f * 2.3) * 0.012 * sstep(0.7, 0.9, p); // bergetar menahan beban
    if (p > 0.88) { // mulai lepas di ujung segmen
      const rel = sstep(0.88, 1.0, p);
      for (const m of [r.muscle1, r.muscle2]) m.scale.set(1.4 - rel * 0.25, 0.74 + rel * 0.18, 0.74 + rel * 0.18);
      r.diagPad.position.x = 1.9 + rel * 0.8;
      r.diagArrow.visible = rel > 0.4;
    }
  }
  else if (inSeg(4, f)) {
    // TEMBAKAN: bidik... LEPAS! (kecepatan asli)
    const p = prog(4, f);
    if (p < 0.3) { aim(); r.bodyG.position.y = 0.52 - 0.03 * sstep(0.1, 0.3, p) + breath; }
    const e = fireAt(4, 0.3, 5);
    const l = seg(4); const fFire = l.f0 + (l.f1 - l.f0) * 0.3;
    if (f >= fFire && f <= fFire + 30) { ext = e; wrap = e >= 1 ? 1 : 0; flyCaught = e >= 1; }
    else if (f > fFire + 30) { const t = clamp01((f - fFire - 30) / 24); ext = 1 - t; flyCaught = true; if (ext <= 0.02) flyAlive = false; }
  }
  else if (inSeg(5, f)) {
    // SECEPAT ITU: putar ulang gerak lambat.
    const p = prog(5, f);
    aim();
    if (p < 0.6) { ext = sstep(0.05, 0.6, p); streak = Math.sin(clamp01((p - 0.05) / 0.55) * Math.PI) * 0.55; if (ext >= 0.99) { wrap = 1; flyCaught = true; } }
    else if (p < 0.78) { ext = 1; wrap = 1; flyCaught = true; }
    else { const t = sstep(0.78, 0.97, p); ext = 1 - t; flyCaught = true; if (ext <= 0.02) flyAlive = false; }
  }
  else if (inSeg(6, f)) {
    // UJUNG LENGKET: makro — bantalan membungkus, lendir meregang.
    const p = prog(6, f);
    ext = 0.97;
    wrap = sstep(0.05, 0.25, p);
    flyCaught = true;
    strand = sstep(0.3, 0.5, p) * (1 - sstep(0.85, 1, p));
    flyLag = strand * 0.22; // mangsa tertahan lendir, tertinggal dari bantalan
    r.flyG.rotation.z = Math.sin(f * 1.3) * 0.18 * (1 - p); // meronta lalu melemah
    if (p > 0.8) ext = lerp(0.97, 0.9, sstep(0.8, 1, p)); // tarikan awal
  }
  else if (inSeg(7, f)) {
    // PENARIKAN: lidah masuk membawa lalat; kunyah; telan.
    const p = prog(7, f);
    const t = sstep(0.05, 0.45, p);
    ext = lerp(0.9, 0, t);
    flyCaught = ext > 0.08;
    if (ext <= 0.08) flyAlive = false;
    if (p >= 0.5 && p < 0.82) r.jawG.rotation.z = -0.11 * Math.abs(Math.sin((f - seg(7).f0) * 0.5));
    if (p >= 0.82) { const g = Math.sin(sstep(0.82, 1, p) * Math.PI); r.throat.scale.set(1.1 + g * 0.25, 0.8 + g * 0.3, 0.8 + g * 0.25); }
  }
  else if (inSeg(8, f)) {
    // PENUTUP: tenang; di akhir ia membidik lagi.
    const p = prog(8, f);
    if (p > 0.55) { aim(); r.headG.rotation.y = -0.12 * sstep(0.55, 0.8, p); }
    flyAlive = false;
  }

  if (f < seg(0).f0) { ext = 0; flyAlive = true; }

  // terapkan lidah
  const L = ext * TONGUE_MAX;
  r.tongueG.visible = ext > 0.003;
  r.tongueG.rotation.z = inSeg(2, f) ? r.tongueG.rotation.z : 0;
  if (!inSeg(2, f)) r.tongueG.rotation.z = 0;
  r.shaft.scale.x = Math.max(L, 0.001);
  r.padG.position.x = L;
  const wrapS = 1 + wrap * 0.18;
  r.padWrap.scale.set(1.22 * wrapS, 0.95 * wrapS, 0.95 * wrapS);
  (r.padWrap.material as THREE.MeshStandardMaterial).opacity = wrap * 0.3;
  r.strands.forEach((s, i) => {
    s.visible = strand > 0.02;
    s.scale.x = 0.1 + strand * (0.22 + i * 0.03);
  });
  r.streaks.forEach((s) => {
    (s.material as THREE.MeshStandardMaterial).opacity = streak;
    s.position.x = L - 0.75;
    s.visible = streak > 0.02;
  });

  // lalat menempel di bantalan / bebas
  if (flyCaught && ext > 0.02) {
    r.flyG.position.set(MOUTH_POS.x + L + 0.12 + flyLag, MOUTH_POS.y + Math.sin(f * 0.9) * 0.02, 0);
    r.flyG.rotation.z = Math.sin(f * 0.9) * 0.15;
    r.wingL.rotation.x = Math.sin(f * 3.2) * 0.4; r.wingR.rotation.x = -Math.sin(f * 3.2) * 0.4;
  }
  r.flyG.visible = flyAlive || flyCaught;

  // kamera
  let cam = keyLerp(camKeys, f);
  if (inSeg(5, f)) { // tracking bantalan lidah pada slow-mo
    const padX = MOUTH_POS.x + ext * TONGUE_MAX;
    cam = { ...cam, tx: lerp(cam.tx, padX, 0.85), px: lerp(cam.px, padX - 1.6, 0.6) };
  }
  camera.position.set(cam.px, cam.py, cam.pz);
  camera.lookAt(cam.tx, cam.ty, cam.tz);
}
