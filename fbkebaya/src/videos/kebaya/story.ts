import * as THREE from "three";
import { KebayaRefs, HumanRefs } from "./world";
import { sstep, lerp, clamp01, applyBlink } from "../../shared/kit";
import { SEG_START, SEG_FRAMES, SCENE_START, TOTAL_FRAMES, QUOTES } from "./timings";

// ------------------------------------------------------------------
// Timeline 6 adegan (30 fps; batas adegan dari timings.ts):
//  S1 seg1 malam  — Mbah Warti menjahit, hook: tiga malam tanpa tidur
//  S2 seg2 siang  — kilas balik: Ratna datang membawa kain brokat biru
//  S3 seg3 siang  — Ratna menunjukkan foto lama; tangan Warti gemetar
//  S4 seg4 malam  — menjahit tanpa henti, lelah, air mata, tangan tak berhenti
//  S5 seg5 siang  — TWIST: Warti sendiri memegang foto, menatap pintu
//  S6 seg6 pagi   — Ratna datang dalam kebaya biru, pamit, pergi;
//                   Warti memeluk sisa kain biru sendirian
// ------------------------------------------------------------------

function mouthAt(f0: number, f1: number, f: number): number {
  if (f < f0 || f > f1) return 0;
  const ph = (f - f0) * 0.85;
  return 0.30 + 0.70 * Math.abs(Math.sin(ph));
}
function quoteMouth(who: string, f: number): number {
  for (const q of QUOTES) if (q.who === who) {
    const m = mouthAt(q.f0, q.f1, f);
    if (m > 0) return m;
  }
  return 0;
}

function setBrows(h: HumanRefs, worry: number, raise: number) {
  h.browL.rotation.z = 0.32 * worry;
  h.browR.rotation.z = -0.32 * worry;
  const y = 0.60 - 0.015 * worry + 0.05 * raise;
  h.browL.position.y = y; h.browR.position.y = y;
}
function setMouth(h: HumanRefs, mv: number, smile: boolean) {
  h.mouthOpen.visible = !smile && mv >= 0.12;
  h.mouthLine.visible = !smile && mv < 0.12;
  h.mouthSmile.visible = smile;
  h.mouthOpen.scale.set(1.05, 0.10 + mv * 0.85, 0.45);
}

interface Pose {
  hipY: number; thigh: number; shin: number; skirtSY: number; skirtY: number;
  spineX: number; headX: number; headY: number; headZ: number;
  shLX: number; shLZ: number; elL: number; shRX: number; shRZ: number; elR: number;
  palms: boolean; worry: number; raise: number; smile: boolean; mouth: number;
  eyesClosed: number;
}
const basePose = (): Pose => ({
  hipY: 1.42, thigh: 0, shin: 0, skirtSY: 1, skirtY: -0.46,
  spineX: 0, headX: 0, headY: 0, headZ: 0,
  shLX: -0.12, shLZ: 0.10, elL: -0.25, shRX: -0.12, shRZ: -0.10, elR: -0.25,
  palms: false, worry: 0, raise: 0, smile: false, mouth: 0, eyesClosed: 0,
});
function applyPose(h: HumanRefs, p: Pose, f: number, blinkOff: number) {
  h.hipG.position.y = p.hipY + Math.sin(f * 0.045 + blinkOff) * 0.006;
  h.hipL.rotation.x = p.thigh; h.hipR.rotation.x = p.thigh;
  h.kneeL.rotation.x = p.shin; h.kneeR.rotation.x = p.shin;
  h.skirt.scale.y = p.skirtSY; h.skirt.position.y = p.skirtY;
  h.spine.rotation.x = p.spineX;
  h.headG.rotation.set(p.headX, p.headY, p.headZ);
  h.shL.rotation.set(p.shLX, 0, p.shLZ);
  h.shR.rotation.set(p.shRX, 0, p.shRZ);
  h.elL.rotation.x = p.elL; h.elR.rotation.x = p.elR;
  h.palmL.visible = p.palms; h.palmR.visible = p.palms;
  setBrows(h, p.worry, p.raise);
  setMouth(h, p.mouth, p.smile);
  applyBlink(h.eyeL, h.eyeR, f, blinkOff);
  if (p.eyesClosed > 0.01) {
    const s = lerp(1, 0.10, clamp01(p.eyesClosed));
    h.eyeL.scale.y = Math.min(h.eyeL.scale.y, s);
    h.eyeR.scale.y = Math.min(h.eyeR.scale.y, s);
  }
}

const SEATED = { hipY: 0.70, thigh: -1.48, shin: 1.42, skirtSY: 0.80, skirtY: -0.28 };
function wartiSeated(): Pose {
  const p = basePose();
  Object.assign(p, SEATED);
  p.spineX = 0.10;
  return p;
}
/** Lengan menjahit: kanan memegang kain di jarum, kiri menahan; osilasi kecil. */
function sewingArms(p: Pose, f: number, amp = 1) {
  const osc = Math.sin(f * 1.7) * 0.030 * amp;
  p.shRX = -0.38 + osc; p.elR = -1.02 + osc * 0.5;
  p.shLX = -0.42 - osc * 0.7; p.elL = -0.92;
  p.shLZ = -0.22; p.shRZ = 0.22;
}
function tearSlide(h: HumanRefs, f: number, start: number, dur = 26) {
  const t = f - start;
  if (t < 0 || t > dur + 14) { h.tear.visible = false; return; }
  h.tear.visible = true;
  const p = clamp01(t / dur);
  h.tear.position.set(0.175, 0.30 - 0.27 * p, 0.345 - 0.014 * p);
  const fade = t > dur ? 1 - (t - dur) / 14 : Math.min(1, t / 3);
  h.tear.scale.set(0.8 * fade, 1.25 * fade, 0.8 * fade);
}

type Cam = { px: number; py: number; pz: number; tx: number; ty: number; tz: number };
const camLerp = (a: Cam, b: Cam, t: number): Cam => ({
  px: lerp(a.px, b.px, t), py: lerp(a.py, b.py, t), pz: lerp(a.pz, b.pz, t),
  tx: lerp(a.tx, b.tx, t), ty: lerp(a.ty, b.ty, t), tz: lerp(a.tz, b.tz, t),
});

function sceneIdx(f: number): number {
  let s = 0;
  for (let i = 0; i < SCENE_START.length; i++) if (f >= SCENE_START[i]) s = i;
  return s;
}
function sceneSpan(i: number): [number, number] {
  const a = SCENE_START[i];
  const b = i + 1 < SCENE_START.length ? SCENE_START[i + 1] : TOTAL_FRAMES;
  return [a, b];
}

// momen-momen turunan di adegan 6 (dihitung dari kutipan Ratna)
const EXIT_F = (QUOTES[2] ? QUOTES[2].f1 : SEG_START[5] + SEG_FRAMES[5] - 60) + 26;
const SCRAP_F = EXIT_F + 128;

export function poseFrame(f: number, r: KebayaRefs, camera: THREE.PerspectiveCamera) {
  const w = r.warti, n = r.ratna;
  const si = sceneIdx(f);
  const [sa, sb] = sceneSpan(si);
  const lt = f - sa;                       // frame lokal adegan
  const dur = sb - sa;
  const wp = wartiSeated();
  const np = basePose();
  let cam: Cam;

  // keadaan bawaan per properti
  r.needle.position.y = 0.16;
  r.clothWork.rotation.z = 0;
  r.bundle.visible = true;
  r.bundle.position.set(0.14, 1.15, 0.80); r.bundle.rotation.set(0, 0.4, 0);
  r.photo.visible = false;
  r.scrap.position.set(-0.88, 1.01, 1.28); r.scrap.rotation.set(0, 0.5, 0);
  r.doorPanel.rotation.y = 0;
  (r.doorGlow.material as THREE.MeshBasicMaterial).opacity = 0.12;
  (r.shaft.material as THREE.MeshBasicMaterial).opacity = 0.09;
  r.lampLight.intensity = 1.4;
  n.kebayaParts.forEach((p) => { p.visible = false; });
  w.tear.visible = false; n.tear.visible = false;

  if (si === 0) {
    // S1 — malam: menjahit (hook)
    n.root.position.set(48, 0, 8);
    sewingArms(wp, f);
    const lift = sstep(dur - 52, dur - 8, lt);
    wp.headX = lerp(0.30, 0.04, lift);
    wp.worry = lerp(0.45, 0.75, lift);
    wp.spineX = 0.14;
    r.needle.position.y = 0.16 + Math.abs(Math.sin(f * 1.7)) * 0.045;
    r.clothWork.rotation.z = Math.sin(f * 1.7) * 0.012;
    r.lampLight.intensity = 3.4;
    r.photo.visible = true;
    r.photo.position.set(-0.98, 1.035, 1.12); r.photo.rotation.set(-1.15, 0.2, 0);
    r.bundle.visible = false;
    cam = camLerp({ px: 0.70, py: 2.35, pz: 3.95, tx: -0.40, ty: 2.02, tz: 0.60 },
                  { px: 0.55, py: 2.25, pz: 3.45, tx: -0.40, ty: 2.02, tz: 0.60 }, sstep(0, dur, lt));
  } else if (si === 1) {
    // S2 — siang: Ratna datang membawa buntelan
    w.root.position.set(-0.45, 0, 0.30); w.root.rotation.y = 0.22;
    n.root.position.set(1.05, 0, 0.95); n.root.rotation.y = -1.02;
    wp.shLX = -0.30; wp.shRX = -0.30; wp.elL = -0.95; wp.elR = -0.95;
    wp.headX = -0.06; wp.headY = 0.36; wp.worry = 0.15;
    wp.smile = lt < dur * 0.35;
    // Ratna memeluk buntelan kain
    r.bundle.position.set(1.14, 1.38, 1.36); r.bundle.rotation.set(0.10, -0.60, 0.15); r.bundle.scale.setScalar(0.92);
    np.shLX = -0.15; np.shRX = -0.55; np.shLZ = 0.12; np.shRZ = -0.18;
    np.elL = -0.85; np.elR = -0.60;
    np.headX = 0.06; np.headY = -0.10;
    np.mouth = quoteMouth("ratna", f);
    np.smile = np.mouth <= 0 && lt > 12;
    cam = camLerp({ px: 0.30, py: 2.20, pz: 5.60, tx: 0.28, ty: 1.70, tz: 0.70 },
                  { px: 0.30, py: 2.10, pz: 5.30, tx: 0.28, ty: 1.70, tz: 0.70 }, sstep(0, dur, lt));
  } else if (si === 2) {
    // S3 — foto lama berpindah tangan; tangan Warti gemetar
    n.root.position.set(1.05, 0, 0.95); n.root.rotation.y = -1.02;
    r.bundle.position.set(0.98, 0.24, 1.58); r.bundle.rotation.set(0.15, 0.4, 0); r.bundle.scale.setScalar(1);
    const ext = sstep(dur * 0.22, dur * 0.45, lt);
    const trf = sstep(dur * 0.66, dur * 0.86, lt);
    // posisi foto: dada Ratna -> tengah -> depan Warti
    const px = lerp(lerp(0.74, 0.30, ext), -0.16, trf);
    const py = lerp(lerp(1.34, 1.40, ext), 1.30, trf);
    const pz = lerp(lerp(1.14, 1.00, ext), 0.74, trf);
    r.photo.visible = true;
    r.photo.position.set(px, py, pz);
    r.photo.rotation.set(-0.30 * trf, lerp(-1.02, 0.22, Math.max(ext, trf)), 0);
    // Ratna: lengan kanan mengulur, lalu turun sesudah serah terima
    np.shRX = lerp(-0.30, -0.95, ext) + 0.65 * trf;
    np.elR = lerp(-0.30, -0.16, ext) - 0.35 * trf;
    np.shRZ = -0.15;
    np.shLX = -0.10; np.elL = -0.32;
    np.headY = -0.14; np.headX = 0.05;
    np.mouth = quoteMouth("ratna", f);
    // Warti: meraih dengan gemetar, lalu memegang foto dengan dua tangan
    const tremble = ext * (1 - trf * 0.6);
    wp.shRX = lerp(-0.30, -0.82, ext);
    wp.elR = -0.45;
    wp.shLX = lerp(-0.30, -0.68, trf); wp.elL = lerp(-0.95, -0.55, trf);
    wp.headX = lerp(0.05, 0.38, Math.max(ext, trf));
    wp.worry = 1;
    // terapkan gemetar langsung ke poros sesudah pose umum
    applyPose(w, wp, f, 7);
    w.shR.rotation.z += Math.sin(f * 2.3) * 0.020 * tremble;
    w.elR.rotation.x += Math.sin(f * 1.9 + 1) * 0.022 * tremble;
    w.headG.rotation.z += Math.sin(f * 1.7) * 0.008 * tremble;
    applyPose(n, np, f, 41);
    cam = camLerp({ px: 0.85, py: 2.25, pz: 4.85, tx: 0.30, ty: 1.85, tz: 0.85 },
                  { px: 0.75, py: 2.15, pz: 4.45, tx: 0.30, ty: 1.85, tz: 0.85 }, sstep(0, dur, lt));
    finishCam(camera, cam);
    return;
  } else if (si === 3) {
    // S4 — malam: lelah, menangis, tangan tidak berhenti
    n.root.position.set(48, 0, 8);
    sewingArms(wp, f);
    const droop = Math.max(
      sstep(dur * 0.30, dur * 0.36, lt) * (1 - sstep(dur * 0.44, dur * 0.52, lt)),
      sstep(dur * 0.64, dur * 0.70, lt) * (1 - sstep(dur * 0.78, dur * 0.86, lt)));
    wp.headX = 0.30 + 0.26 * droop;
    wp.spineX = 0.14 + 0.10 * droop;
    wp.eyesClosed = droop;
    wp.worry = 0.8;
    // usap air mata dengan tangan kiri di antara dua kantuk (jarum tetap jalan)
    const wipe = sstep(dur * 0.54, dur * 0.58, lt) * (1 - sstep(dur * 0.62, dur * 0.66, lt));
    if (wipe > 0.01) {
      wp.shLX = lerp(wp.shLX, -0.55, wipe); wp.elL = lerp(wp.elL, -2.35, wipe);
    }
    tearSlide(w, f, sa + Math.round(dur * 0.47), 26);
    r.needle.position.y = 0.16 + Math.abs(Math.sin(f * 1.7)) * 0.045;
    r.clothWork.rotation.z = Math.sin(f * 1.7) * 0.012;
    r.lampLight.intensity = 3.4;
    r.photo.visible = true;
    r.photo.position.set(-0.98, 1.035, 1.12); r.photo.rotation.set(-1.15, 0.2, 0);
    r.bundle.visible = false;
    cam = camLerp({ px: 0.55, py: 2.30, pz: 3.85, tx: -0.42, ty: 2.00, tz: 0.62 },
                  { px: 0.45, py: 2.20, pz: 3.35, tx: -0.42, ty: 2.00, tz: 0.62 }, sstep(0, dur, lt));
  } else if (si === 4) {
    // S5 — TWIST: Warti sendiri, memegang foto, menatap ke arah pintu
    n.root.position.set(48, 0, 8);
    wp.shLX = -0.25; wp.shRX = -0.25; wp.elL = -2.35; wp.elR = -2.35;
    wp.shLZ = 0.40; wp.shRZ = -0.40;
    const gaze = sstep(dur * 0.55, dur * 0.75, lt);
    wp.headX = lerp(0.32, 0.04, gaze);
    wp.headY = lerp(0, 0.48, gaze);
    wp.worry = lerp(0.85, 0.30, sstep(dur * 0.78, dur * 0.97, lt));
    wp.smile = lt > dur * 0.86;
    r.bundle.visible = false;
    r.photo.visible = true;
    r.photo.position.set(-0.40, 1.58, 0.84); r.photo.rotation.set(-0.15, 0.22, 0);
    tearSlide(w, f, sa + Math.round(dur * 0.30), 30);
    cam = camLerp({ px: 0.18, py: 2.00, pz: 3.60, tx: -0.44, ty: 1.92, tz: 0.42 },
                  { px: -0.10, py: 2.02, pz: 2.42, tx: -0.44, ty: 1.92, tz: 0.42 }, sstep(0, dur, lt));
  } else {
    // S6 — pagi: Ratna berkebaya biru, pamit, pergi; Warti memeluk sisa kain
    n.kebayaParts.forEach((p) => { p.visible = true; });
    r.bundle.visible = false;
    // Warti berdiri menyambut (di depan meja, sisi kiri)
    w.root.position.set(-0.85, 0, 0.30); w.root.rotation.y = 0.55;
    const wpStand = basePose();
    wpStand.headY = 0.30; wpStand.smile = f < EXIT_F + 40;
    wpStand.worry = lerp(0, 0.4, sstep(EXIT_F + 40, EXIT_F + 110, f));
    wpStand.shLX = -0.38; wpStand.shRX = -0.38; wpStand.elL = -1.55; wpStand.elR = -1.55;
    if (f >= SCRAP_F) {
      // memeluk sisa kain ke dada
      const hug = sstep(SCRAP_F, SCRAP_F + 42, f);
      wpStand.shLX = lerp(-0.38, -0.20, hug); wpStand.shRX = lerp(-0.38, -0.20, hug);
      wpStand.elL = lerp(-1.55, -1.85, hug); wpStand.elR = lerp(-1.55, -1.85, hug);
      wpStand.shLZ = lerp(0.10, -0.55, hug); wpStand.shRZ = lerp(-0.10, 0.55, hug);
      wpStand.headX = lerp(0, 0.37, hug);
      wpStand.headY = lerp(0.30, 0.05, hug);
      wpStand.smile = false; wpStand.worry = lerp(0.4, 0.78, hug);
      const sp = sstep(SCRAP_F + 6, SCRAP_F + 46, f);
      r.scrap.position.set(lerp(-0.88, -0.85, sp), lerp(1.01, 2.02, sp), lerp(1.28, 0.88, sp));
      r.scrap.rotation.set(-0.15 * sp, 0.5 - 0.05 * sp, 0);
      tearSlide(w, f, SCRAP_F + 34, 26);
    }
    Object.assign(wp, wpStand);
    // Ratna: berdiri berkebaya, berbicara, lalu berjalan keluar
    if (f < EXIT_F) {
      n.root.position.set(0.95, 0, 1.00); n.root.rotation.y = -0.55;
      np.shRX = -0.25; np.elR = -1.45; np.shRZ = -0.12;   // tangan menyentuh kebaya
      np.shLX = -0.10; np.elL = -0.30;
      np.smile = true;
      np.mouth = quoteMouth("ratna", f);
      np.headX = 0.04; np.headY = 0.12;
    } else if (f < EXIT_F + 118) {
      const t = (f - EXIT_F) / 118;
      const turn = sstep(0, 0.22, t);
      n.root.rotation.y = lerp(-0.55, 2.61, turn);
      const mv = sstep(0.10, 0.30, t) * (1 - sstep(0.92, 1, t));
      const dist = sstep(0.10, 1, t);
      n.root.position.set(lerp(0.95, 2.66, dist), 0, lerp(1.00, -1.80, dist));
      const phase = dist * 9.5;
      const amp = Math.sin(Math.PI * clamp01(mv));
      np.hipY = 1.42 - Math.abs(Math.sin(phase)) * 0.05 * amp;
      np.smile = false;
      applyPose(n, np, f, 41);
      n.hipL.rotation.x = Math.sin(phase) * 0.5 * amp;
      n.hipR.rotation.x = -Math.sin(phase) * 0.5 * amp;
      n.kneeL.rotation.x = Math.max(0, -Math.sin(phase + 0.9)) * 0.8 * amp;
      n.kneeR.rotation.x = Math.max(0, Math.sin(phase + 0.9)) * 0.8 * amp;
      n.shL.rotation.x = -0.12 - Math.sin(phase) * 0.3 * amp;
      n.shR.rotation.x = -0.12 + Math.sin(phase) * 0.3 * amp;
      const open = sstep(EXIT_F + 55, EXIT_F + 80, f) * (1 - sstep(EXIT_F + 112, EXIT_F + 132, f));
      r.doorPanel.rotation.y = -1.45 * open;
      (r.doorGlow.material as THREE.MeshBasicMaterial).opacity = 0.12 + 0.73 * open;
      applyPose(w, wp, f, 7);
      cam = camLerp({ px: 0.10, py: 2.20, pz: 5.60, tx: 0.05, ty: 1.70, tz: 0.60 },
                    { px: 0.85, py: 2.15, pz: 5.30, tx: 1.35, ty: 1.55, tz: -0.90 },
                    sstep(EXIT_F, EXIT_F + 42, f));
      finishCam(camera, cam);
      return;
    } else {
      n.root.position.set(48, 0, 8);
    }
    r.photo.visible = true;
    r.photo.position.set(-0.98, 1.035, 1.12); r.photo.rotation.set(-1.15, 0.2, 0);
    if (f < SCRAP_F) {
      cam = { px: 0.10, py: 2.20, pz: 5.60, tx: 0.05, ty: 1.70, tz: 0.60 };
    } else {
      cam = camLerp({ px: 0.32, py: 2.15, pz: 5.50, tx: 0.30, ty: 1.55, tz: 0.60 },
                    { px: -0.05, py: 1.95, pz: 3.55, tx: -0.80, ty: 1.60, tz: 0.35 },
                    sstep(SCRAP_F, SCRAP_F + 50, f));
    }
  }

  applyPose(w, wp, f, 7);
  if (si === 1 || si === 2) applyPose(n, np, f, 41);
  else if (si === 5 && f < EXIT_F) applyPose(n, np, f, 41);

  // nyala lampu berdenyut
  const fl = 1 + 0.13 * Math.sin(f * 0.9) + 0.07 * Math.sin(f * 2.27);
  r.lampFlame.scale.set(0.8, 1.5 * fl, 0.8);

  finishCam(camera, cam!);
}

function finishCam(camera: THREE.PerspectiveCamera, cam: Cam) {
  camera.position.set(cam.px, cam.py, cam.pz);
  camera.lookAt(cam.tx, cam.ty, cam.tz);
}
