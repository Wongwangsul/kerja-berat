import * as THREE from "three";
import { BisyrRefs, HumanRefs } from "./world";
import { sstep, lerp, clamp01, applyBlink } from "../../shared/kit";

// ------------------------------------------------------------------
// Timeline (30 fps, total 1519 frame ≈ 50,6 dtk mengikuti narasi):
//  A 0–129     dapur: karung kosong dijungkirkan (HOOK)
//  B 130–289   halaman: lelaki berjalan mendekat & membungkuk hormat
//  C 290–545   berlutut memohon kepada Bisyr
//  D 546–703   dekat Bisyr: terkejut, lalu menjawab
//  E 704–793   sisipan dapur: mangkuk & karung kosong
//  F 794–1030  dua tokoh: "berdoalah engkau sendiri" — lelaki tersadar
//  G 1031–1269 lelaki berdoa sendiri, cahaya turun
//  H 1270–1393 dekat wajah: cemas → tenang
//  I 1394–1518 pintu ijabah bercahaya terbuka + kartu penutup
// ------------------------------------------------------------------
export const TOTAL_FRAMES = 1519;
export const HOOK1 = { f0: 14, f1: 118 };
export const HOOK2 = { f0: 44, f1: 118 };
export const CARD_F = 1452;

// interval kata (detik) dari transkripsi — menggerakkan mulut penutur
const MAN_WORDS: [number, number][] = [[9.78, 10.14], [10.14, 10.46], [10.46, 11.30], [11.30, 11.98], [11.98, 12.34], [12.34, 12.62], [12.62, 13.66], [13.66, 13.76], [13.76, 14.32], [14.32, 14.58], [14.58, 15.14], [15.14, 15.84], [15.84, 16.34], [16.34, 16.62], [16.62, 17.44]];
const BISYR_WORDS: [number, number][] = [[22.12, 22.36], [22.36, 22.98], [22.98, 23.46], [23.46, 24.22], [24.22, 24.50], [24.50, 24.76], [24.76, 25.18], [25.18, 25.46], [25.46, 25.74], [25.74, 25.98], [25.98, 26.44], [26.44, 27.20], [27.20, 27.74], [27.74, 28.38], [28.38, 28.76], [28.76, 29.04], [29.04, 29.40], [29.40, 30.36], [30.36, 31.24], [31.24, 31.76], [31.76, 31.94], [31.94, 32.36], [32.36, 32.60], [32.60, 32.80], [32.80, 33.24]];

function mouthAt(words: [number, number][], f: number): number {
  const t = f / 30;
  for (const [a, b] of words) {
    if (t >= a - 0.02 && t <= b + 0.02) {
      const ph = (t - a) * 21;
      return 0.30 + 0.70 * Math.abs(Math.sin(ph));
    }
  }
  return 0;
}

// mode alis: worry (ujung dalam turun), raise (naik), flat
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
}
const basePose = (): Pose => ({
  hipY: 1.42, thigh: 0, shin: 0, skirtSY: 1, skirtY: -0.46,
  spineX: 0, headX: 0, headY: 0, headZ: 0,
  shLX: -0.12, shLZ: 0.10, elL: -0.25, shRX: -0.12, shRZ: -0.10, elR: -0.25,
  palms: false, worry: 0, raise: 0, smile: false, mouth: 0,
});
function applyPose(h: HumanRefs, p: Pose, f: number, blinkOff: number) {
  h.hipG.position.y = p.hipY + Math.sin(f * 0.045 + blinkOff) * 0.006; // napas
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
}
// varian dengan ayunan kaki/tangan terpisah (berjalan)
function applyPoseWalk(h: HumanRefs, p: Pose, f: number, thL: number, thR: number, shL: number, shR: number) {
  applyPose(h, p, f, 7);
  h.hipL.rotation.x = thL; h.hipR.rotation.x = thR;
  h.shL.rotation.x = shL; h.shR.rotation.x = shR;
}

const bisyrBase = (): Pose => {
  const p = basePose();
  p.hipY = 0.62; p.skirtSY = 0.55; p.skirtY = -0.28;
  p.shLX = -0.30; p.shLZ = 0.20; p.elL = -0.55;
  p.shRX = -0.30; p.shRZ = -0.20; p.elR = -0.55;
  p.headX = 0.05;
  return p;
};

type Cam = { px: number; py: number; pz: number; tx: number; ty: number; tz: number };
const camLerp = (a: Cam, b: Cam, t: number): Cam => ({
  px: lerp(a.px, b.px, t), py: lerp(a.py, b.py, t), pz: lerp(a.pz, b.pz, t),
  tx: lerp(a.tx, b.tx, t), ty: lerp(a.ty, b.ty, t), tz: lerp(a.tz, b.tz, t),
});

function cameraFor(f: number, walkP: number): Cam {
  if (f < 130) { // A dapur — jauh di sudut ruangan, lelaki menghadap kamera, dorong pelan
    const t = sstep(0, 129, f);
    return camLerp({ px: 37.30, py: 1.85, pz: 3.60, tx: 40.10, ty: 1.12, tz: 0.50 },
                   { px: 37.55, py: 1.78, pz: 3.35, tx: 40.10, ty: 1.12, tz: 0.50 }, t);
  }
  if (f < 290) { // B halaman lebar, menggeser mengikuti lelaki
    const tx = lerp(-2.7, -0.3, walkP);
    return { px: lerp(-2.2, -0.9, walkP), py: 2.6, pz: 9.4, tx, ty: 1.5, tz: 0 };
  }
  if (f < 546) return { px: 0.10, py: 2.2, pz: 5.6, tx: -0.15, ty: 1.65, tz: 0.05 };       // C
  if (f < 704) return { px: -0.75, py: 2.45, pz: 2.75, tx: 1.05, ty: 1.85, tz: -0.35 };    // D (OTS dari bahu lelaki)
  if (f < 794) { // E sisipan dapur — dari sudut ruangan, tikar & karung utuh terlihat
    const t = sstep(704, 793, f);
    return camLerp({ px: 37.15, py: 1.65, pz: 3.75, tx: 40.00, ty: 0.42, tz: 0.65 },
                   { px: 37.40, py: 1.58, pz: 3.50, tx: 40.00, ty: 0.42, tz: 0.65 }, t);
  }
  if (f < 1031) return { px: 0.05, py: 2.3, pz: 6.1, tx: 0.0, ty: 1.60, tz: 0 };           // F
  if (f < 1270) return { px: -3.90, py: 2.35, pz: -1.55, tx: -1.05, ty: 1.75, tz: 0.30 };  // G (profil dari kiri-depan)
  if (f < 1394) return { px: -0.62, py: 2.34, pz: -1.50, tx: -1.14, ty: 2.22, tz: 0.33 };  // H
  return { px: -4.30, py: 2.6, pz: 4.60, tx: 0.60, ty: 1.50, tz: -0.90 };                  // I
}

const KNEEL = { hipY: 0.66, thigh: -0.52, shin: 2.08, skirtSY: 0.66, skirtY: -0.24 };
const CROUCH = { hipY: 0.80, thigh: -1.12, shin: 1.92, skirtSY: 0.74, skirtY: -0.30 };

export function poseFrame(f: number, r: BisyrRefs, camera: THREE.PerspectiveCamera) {
  const man = r.man, bis = r.bisyr;
  const mp = basePose(), bp = bisyrBase();
  let walkP = 0;

  // ---------------- keadaan bersama per shot
  if (f < 130) {
    // A — dapur: jongkok di depan karung
    man.root.position.set(40.15, 0, 0.55); man.root.rotation.y = -0.70;
    const ca = sstep(0, 25, f);
    Object.assign(mp, { hipY: lerp(1.42, CROUCH.hipY, ca), thigh: lerp(0, CROUCH.thigh, ca), shin: lerp(0, CROUCH.shin, ca), skirtSY: lerp(1, CROUCH.skirtSY, ca), skirtY: lerp(-0.46, CROUCH.skirtY, ca) });
    mp.spineX = 0.30 * ca; mp.headX = 0.18 - 0.24 * sstep(78, 105, f); mp.headY = 0.18 * sstep(78, 105, f);
    const reach = sstep(30, 55, f) * (1 - sstep(98, 122, f));
    mp.shRX = lerp(-0.12, -1.02, reach); mp.elR = -0.30;
    mp.shLX = lerp(-0.12, -0.92, reach); mp.elL = -0.38;
    mp.worry = 1;
    const tip = sstep(38, 62, f);
    r.sack.rotation.x = -1.85 * tip; r.sack.rotation.z = 0.13 * tip;
    // debu tepung terakhir beterbangan lalu jatuh
    r.dust.forEach((d, i) => {
      const p = clamp01((f - 58 - i * 3) / 36);
      const on = p > 0 && p < 1 && f < 130;
      d.visible = on;
      if (on) {
        const ox = Math.sin(i * 7.3) * 0.28, oz = Math.cos(i * 5.1) * 0.15;
        d.position.set(-0.45 + ox * p + Math.sin(f * 0.3 + i) * 0.008, 0.48 - 0.40 * p * p, 0.72 + oz * p);
        const s = 0.6 + p * 1.7; d.scale.setScalar(s);
        (d.material as THREE.MeshStandardMaterial).opacity = 0.5 * (1 - p);
      }
    });
  } else if (f < 290) {
    // B — berjalan mendekat, lalu membungkuk hormat
    walkP = sstep(140, 245, f);
    const dist = walkP * 3.62;
    man.root.position.set(lerp(-4.7, -1.15, walkP), 0, lerp(0.95, 0.35, walkP));
    man.root.rotation.y = lerp(1.73, 1.88, walkP);
    const amp = Math.sin(Math.PI * clamp01((f - 138) / 112));
    const phase = dist / 0.62 * Math.PI;
    mp.hipY = 1.42 - Math.abs(Math.sin(phase)) * 0.055 * amp + (f > 245 ? -0.05 * sstep(246, 254, f) * (1 - sstep(268, 282, f)) : 0);
    const bow = sstep(252, 274, f);
    mp.spineX = 0.32 * bow; mp.headX = 0.26 * bow;
    mp.shLX = -0.12 + Math.sin(phase) * 0.36 * amp - 0.38 * bow;
    mp.shRX = -0.12 - Math.sin(phase) * 0.36 * amp - 0.38 * bow;
    mp.elL = -0.30 - 0.55 * bow; mp.elR = -0.30 - 0.55 * bow;
    mp.worry = 0.85;
    applyPoseWalk(man, mp, f, Math.sin(phase) * 0.52 * amp, -Math.sin(phase) * 0.52 * amp, mp.shLX, mp.shRX);
    man.kneeL.rotation.x = Math.max(0, -Math.sin(phase + 0.9)) * 0.85 * amp;
    man.kneeR.rotation.x = Math.max(0, Math.sin(phase + 0.9)) * 0.85 * amp;
    // Bisyr mengangkat kepala menyambut
    const greet = sstep(212, 242, f);
    bp.headX = lerp(0.05, -0.10, greet); bp.headY = -0.12 * greet;
    applyPose(bis, bp, f, 53);
    finishFrame(f, r, camera, walkP);
    return;
  } else if (f < 546) {
    // C — berlutut & memohon
    man.root.position.set(-1.15, 0, 0.35); man.root.rotation.y = 1.88;
    const dip = -0.05 * sstep(290, 297, f) * (1 - sstep(297, 306, f));
    const ka = sstep(298, 332, f);
    Object.assign(mp, { hipY: lerp(1.42, KNEEL.hipY, ka) + dip, thigh: lerp(0, KNEEL.thigh, ka), shin: lerp(0, KNEEL.shin, ka), skirtSY: lerp(1, KNEEL.skirtSY, ka), skirtY: lerp(-0.46, KNEEL.skirtY, ka) });
    const plead = sstep(338, 368, f);
    mp.shLX = lerp(-0.12, -0.88, plead); mp.shRX = lerp(-0.12, -0.88, plead);
    mp.shLZ = lerp(0.10, 0.30, plead); mp.shRZ = lerp(-0.10, -0.30, plead);
    mp.elL = lerp(-0.25, -0.52, plead); mp.elR = lerp(-0.25, -0.52, plead);
    mp.palms = plead > 0.4;
    mp.headX = 0.30 * (1 - sstep(330, 360, f)) + 0.26 * sstep(405, 428, f) * (1 - sstep(468, 498, f));
    mp.spineX = 0.16 * sstep(405, 428, f) * (1 - sstep(468, 498, f)) + 0.08 * ka;
    mp.worry = 1;
    mp.mouth = mouthAt(MAN_WORDS, f);
    // Bisyr mendengarkan: anggukan kecil pada jeda kalimat
    const nod = Math.max(sstep(378, 388, f) * (1 - sstep(392, 404, f)), sstep(466, 476, f) * (1 - sstep(480, 492, f)));
    bp.headX = 0.05 + 0.09 * nod; bp.worry = 0.35;
  } else if (f < 704) {
    // D — Bisyr menjawab (lelaki tetap berlutut di luar bingkai dekat)
    man.root.position.set(-1.15, 0, 0.35); man.root.rotation.y = 1.88;
    Object.assign(mp, KNEEL); mp.headX = 0.02; mp.worry = 0.9;
    mp.shLX = -0.88; mp.shRX = -0.88; mp.elL = -0.52; mp.elR = -0.52; mp.palms = true;
    const shake = Math.sin((f - 574) * 0.30) * 0.07 * sstep(574, 584, f) * (1 - sstep(600, 618, f));
    bp.headY = shake; bp.raise = 0.85 * sstep(548, 566, f) * (1 - sstep(600, 622, f));
    bp.headX = -0.05;
    const point = sstep(610, 634, f);
    bp.shRX = lerp(-0.30, -1.52, point); bp.elR = lerp(-0.55, -0.22, point);
    const openPalm = sstep(676, 694, f);
    bp.shLX = lerp(-0.30, -0.72, openPalm); bp.elL = lerp(-0.55, -0.28, openPalm);
    bp.palms = openPalm > 0.4;
    bp.mouth = mouthAt(BISYR_WORDS, f);
  } else if (f < 794) {
    // E — sisipan dapur kosong (lelaki di luar set; karung & mangkuk yang bicara)
    man.root.position.set(48.0, 0, 8.0);
    r.sack.rotation.x = -1.85; r.sack.rotation.z = 0.13;
    r.dust.forEach((d) => { d.visible = false; });
  } else if (f < 1031) {
    // F — jawaban inti: telapak terbuka ke lelaki, lalu tangan ke dada
    man.root.position.set(-1.15, 0, 0.35);
    man.root.rotation.y = lerp(1.88, 2.75, sstep(1000, 1030, f)); // berbalik menghadap pintu di akhir
    Object.assign(mp, KNEEL);
    mp.worry = lerp(0.9, 0.25, sstep(940, 1010, f));
    mp.raise = 0.7 * sstep(858, 878, f) * (1 - sstep(896, 916, f)); // tersentak paham
    mp.headX = lerp(0.02, -0.07, sstep(858, 878, f)) + 0.20 * sstep(996, 1024, f); // lalu menunduk merenung
    const nod = sstep(950, 968, f) * (1 - sstep(972, 996, f));
    mp.headX += 0.10 * nod;
    mp.shLX = -0.30; mp.shRX = -0.30; mp.elL = -0.5; mp.elR = -0.5;
    bp.mouth = mouthAt(BISYR_WORDS, f);
    const toMan = sstep(796, 824, f) * (1 - sstep(946, 962, f));
    bp.shRX = lerp(-0.30, -0.98, toMan); bp.elR = lerp(-0.55, -0.18, toMan);
    bp.shRZ = lerp(-0.20, -0.42, toMan);
    const press = Math.sin((f - 911) * 0.22) * 0.05 * sstep(911, 925, f) * (1 - sstep(938, 950, f));
    bp.shRX += press;
    const toChest = sstep(958, 982, f);
    bp.shRX = lerp(bp.shRX, -0.42, toChest); bp.elR = lerp(bp.elR, -2.05, toChest);
    bp.palms = toMan > 0.4 && toChest < 0.5;
    bp.headY = -0.10;
  } else {
    // G/H/I — berdoa sendiri
    man.root.position.set(-1.15, 0, 0.35); man.root.rotation.y = 2.75;
    Object.assign(mp, KNEEL);
    const dip = -0.035 * sstep(1038, 1052, f) * (1 - sstep(1052, 1066, f)); // antisipasi
    mp.hipY = KNEEL.hipY + dip;
    const lift = sstep(1055, 1140, f) + Math.sin(sstep(1055, 1162, f) * Math.PI) * 0.055; // lepas + follow-through
    mp.shLX = lerp(-0.30, -2.38, lift); mp.shRX = lerp(-0.30, -2.38, lift);
    mp.shLZ = lerp(0.10, 0.34, lift); mp.shRZ = lerp(-0.10, -0.34, lift);
    mp.elL = lerp(-0.5, -0.34, lift); mp.elR = lerp(-0.5, -0.34, lift);
    mp.palms = lift > 0.35;
    mp.headX = lerp(0.20, -0.22, sstep(1090, 1175, f));
    mp.worry = lerp(0.25, 0, sstep(1288, 1355, f));
    mp.smile = f >= 1352;
    if (f >= 1394) { // I — tangan turun, membungkuk syukur
      const down = sstep(1430, 1495, f);
      mp.shLX = lerp(mp.shLX, -0.45, down); mp.shRX = lerp(mp.shRX, -0.45, down);
      mp.elL = lerp(mp.elL, -0.6, down); mp.elR = lerp(mp.elR, -0.6, down);
      mp.palms = down < 0.5;
      mp.headX = lerp(mp.headX, 0.38, down);
      mp.spineX = 0.16 * down;
    }
    // Bisyr menyaksikan dengan senyum lembut
    bp.smile = f >= 1100; bp.headX = 0.10; bp.headY = 0.15;
    // cahaya doa
    const lightAmt = sstep(1110, 1245, f);
    (r.cone.material as THREE.MeshBasicMaterial).opacity = 0.15 * lightAmt + (f >= 1270 ? 0.02 : 0);
    r.spot.intensity = 16 * lightAmt;
    r.motes.forEach((m, i) => {
      const on = lightAmt > 0.02;
      m.visible = on;
      if (on) {
        const rad = 0.25 + ((i * 37) % 10) / 10 * 0.85;
        const ang = i * 2.39 + f * 0.004 * (1 + (i % 3) * 0.3);
        const y = 0.45 + (((f * (0.006 + (i % 5) * 0.0016) + (i * 0.173)) % 1) * 3.3);
        m.position.set(-1.15 + Math.cos(ang) * rad, y, 0.35 + Math.sin(ang) * rad * 0.7);
        (m.material as THREE.MeshStandardMaterial).opacity = 0.55 * lightAmt * (1 - (y - 0.45) / 3.6);
      }
    });
    // pintu ijabah
    const glowAmt = sstep(1398, 1452, f);
    (r.doorGlow.material as THREE.MeshBasicMaterial).opacity = 0.85 * glowAmt;
    const open = sstep(1425, 1492, f);
    r.doorL.rotation.y = 1.65 * open;
    r.doorR.rotation.y = -1.65 * open;
  }

  if (f >= 130 && f < 704 || f >= 794) { /* eksterior: karung tetap tegak */ }
  if (f < 704 || f >= 794) r.sack.rotation.x = f < 130 ? r.sack.rotation.x : 0;

  applyPose(man, mp, f, 7);
  if (!(f >= 130 && f < 290)) applyPose(bis, bp, f, 53);

  // nyala lampu dapur berdenyut
  const fl = 1 + 0.13 * Math.sin(f * 0.9) + 0.07 * Math.sin(f * 2.27);
  r.lampFlame.scale.set(0.8, 1.5 * fl, 0.8);

  finishFrame(f, r, camera, walkP);
}

function finishFrame(f: number, r: BisyrRefs, camera: THREE.PerspectiveCamera, walkP: number) {
  const cam = cameraFor(f, walkP);
  camera.position.set(cam.px, cam.py, cam.pz);
  camera.lookAt(cam.tx, cam.ty, cam.tz);
}
