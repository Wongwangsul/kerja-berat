import * as THREE from "three";
import { CatRefs } from "./world";
import {
  sstep, lerp, keyLerp, lineAt, mouthVal, applyBlink, pulseSparkles,
  driftClouds, swayFlowers,
} from "../../shared/kit";
import timing from "./timing.json";

const LINES = timing.lines;
const MOUTH = timing.mouth as unknown as Record<string, number[]>;

// Scene boundaries (frames, timing ASLI dari ~/workspace/proyek/panggung-satwa-ep8/timing.json
//  59 giliran, total 17534 frame = 584,453 dtk; dipetakan piecewise-linear per-line
//  dari provisional 17916 frame; frame akhir 17915 -> 17533 (pola Ep7: total-1):
//  s1_teras    12–3132    (seg 0–9)   benang hilang dari teras, jejak ditemukan
//  s2_jejak    3158–7254  (seg 10–23) mengikuti jejak benang melintasi kebun
//  s3_rencana  7254–10989 (seg 24–36) rencana tim: Cici mengenali ujung benang
//  s4_semak    10989–14435 (seg 37–48) mendekati semak, Bono bersemangat
//  s5_penanda  14435–17534 (seg 49–58) benang melingkari sarang + anak ayam
//  tail sampai 17533 (TOTAL_FRAMES - 1)

export const TOTAL_FRAMES = timing.frames;

// ---- keyframes (x, y, z, ry) — ry 0 = menghadap +x (kanan), π = menghadap −x,
// ry −π/2 = menghadap kamera. Jalur z terpisah per tokoh (pelajaran Ep7):
// Miko z +0,9 (PALING DEPAN), Cici z +0,8..−0,2, Bono z −0,6 (belakang).
const CAT_KEYS = [
  { f: 0, x: -5.8, y: 0, z: 1.0, ry: 0 },   // di teras, dekat ujung benang
  { f: 589, x: -5.4, y: 0, z: 1.0, ry: 0 },  // menyadari benang hilang (line 2)
  { f: 1233, x: -5.1, y: 0, z: 0.95, ry: 0 }, // mengendap ke ujung benang
  { f: 2051, x: -4.7, y: 0, z: 0.9, ry: 0.3 },
  { f: 3132, x: -3.8, y: 0, z: 0.9, ry: 0 },
  { f: 4079, x: -2.6, y: 0, z: 0.9, ry: 0 },  // mengikuti jejak diam-diam (s2)
  { f: 5136, x: -0.6, y: 0, z: 0.9, ry: 0 },
  { f: 6114, x: 1.0, y: 0, z: 0.9, ry: 0 },
  { f: 7228, x: 2.2, y: 0, z: 0.9, ry: 0 },
  { f: 8182, x: 2.6, y: 0, z: 0.9, ry: Math.PI }, // berunding, hadap Bono/Cici (s3)
  { f: 9175, x: 2.6, y: 0, z: 0.9, ry: Math.PI },
  { f: 10069, x: 3.0, y: 0, z: 0.9, ry: Math.PI },
  { f: 10963, x: 3.4, y: 0, z: 0.9, ry: 0 },
  { f: 12011, x: 4.4, y: 0, z: 0.9, ry: 0 },  // mendekati semak (s4)
  { f: 12787, x: 4.9, y: 0, z: 0.9, ry: 0 },
  { f: 13653, x: 6.0, y: 0, z: 0.8, ry: 0 },
  { f: 14410, x: 6.4, y: 0, z: 0.6, ry: 0 },
  { f: 15138, x: 6.1, y: 0, z: -0.7, ry: -Math.PI / 2 }, // di sarang, hadap kamera (s5)
  { f: 16056, x: 6.1, y: 0, z: -0.7, ry: -Math.PI / 2 },
  { f: 17533, x: 6.1, y: 0, z: -0.7, ry: -Math.PI / 2 },
];

const DOG_KEYS = [
  { f: 0, x: -2.2, y: 0, z: 0.2, ry: Math.PI }, // di teras, hadap Miko
  { f: 791, x: -2.6, y: 0, z: 0.0, ry: Math.PI }, // mengendus
  { f: 1629, x: -3.0, y: 0, z: -0.2, ry: Math.PI },
  { f: 3132, x: -2.8, y: 0, z: -0.4, ry: 0 },
  { f: 4079, x: -1.6, y: 0, z: -0.5, ry: 0 },  // mengendus jejak (s2)
  { f: 5136, x: 0.4, y: 0, z: -0.6, ry: 0 },
  { f: 6114, x: 1.8, y: 0, z: -0.6, ry: 0 },
  { f: 7228, x: 3.0, y: 0, z: -0.6, ry: 0 },
  { f: 8182, x: 4.0, y: 0, z: -0.6, ry: Math.PI }, // berunding, hadap Miko (s3)
  { f: 9175, x: 4.4, y: 0, z: -0.6, ry: Math.PI },
  { f: 10069, x: 4.2, y: 0, z: -0.6, ry: Math.PI },
  { f: 10963, x: 4.4, y: 0, z: -0.6, ry: 0 },
  { f: 12011, x: 5.4, y: 0, z: -0.6, ry: 0 },  // bersemangat mendahului (s4)
  { f: 12787, x: 6.9, y: 0, z: -0.6, ry: 0 },
  { f: 13653, x: 7.6, y: 0, z: -0.6, ry: 0 },
  { f: 14410, x: 7.9, y: 0, z: -0.6, ry: 0 },
  { f: 15138, x: 8.5, y: 0, z: -0.7, ry: -Math.PI / 2 }, // di sarang, hadap kamera (s5)
  { f: 16056, x: 8.8, y: 0, z: -0.7, ry: -Math.PI / 2 },
  { f: 17533, x: 8.8, y: 0, z: -0.7, ry: -Math.PI / 2 },
];

const HEN_KEYS = [
  { f: 0, x: -4.4, y: 0, z: 0.8, ry: 0 },   // mematuk di tepi teras
  { f: 891, x: -3.7, y: 0, z: 0.8, ry: 0 },
  { f: 1845, x: -3.4, y: 0, z: 0.7, ry: 0 },
  { f: 3132, x: -3.2, y: 0, z: 0.7, ry: 0 },
  { f: 4079, x: -2.2, y: 0, z: 0.6, ry: 0 },  // mengikuti sambil mematuk (s2)
  { f: 5136, x: -1.6, y: 0, z: 0.5, ry: 0 },
  { f: 6114, x: -0.2, y: 0, z: 0.4, ry: 0 },
  { f: 7228, x: 1.4, y: 0, z: 0.3, ry: 0 },
  { f: 8182, x: 3.0, y: 0, z: 0.3, ry: 0 },  // mengenali ujung benang (s3)
  { f: 9175, x: 3.6, y: 0, z: 0.3, ry: 0 },
  { f: 10069, x: 3.8, y: 0, z: 0.3, ry: 0 },
  { f: 10963, x: 4.0, y: 0, z: 0.3, ry: 0 },
  { f: 12011, x: 5.0, y: 0, z: 0.2, ry: 0 },  // memimpin ke semak (s4)
  { f: 12787, x: 6.1, y: 0, z: 0.0, ry: 0 },
  { f: 13653, x: 6.4, y: 0, z: -0.1, ry: 0 },
  { f: 14410, x: 6.7, y: 0, z: -0.2, ry: 0 },
  { f: 15138, x: 6.9, y: 0, z: -0.5, ry: -Math.PI / 2 }, // di sarang, hadap kamera (s5)
  { f: 16056, x: 6.9, y: 0, z: -0.5, ry: -Math.PI / 2 },
  { f: 17533, x: 6.9, y: 0, z: -0.5, ry: -Math.PI / 2 },
];

// gulungan benang: hilang s1–s4, ditemukan utuh di pangkal semak s5
const BALL_KEYS = [
  { f: 0, x: 8.2, y: 0.42, z: -0.3 },
  { f: 14435, x: 8.2, y: 0.42, z: -0.3 },
  { f: 17533, x: 8.2, y: 0.42, z: -0.3 },
];

/** Landscape fit: visible width at distance z (fov 42, 16:9) ≈ z * 1.3647. */
function fitZLand(spread: number, margin = 1.2, zMin = 8.0, zMax = 14): number {
  return Math.max(zMin, Math.min(zMax, (spread + margin) / 1.3647));
}

/** Kecepatan gerak (untuk bob lari): |Δx| per 48 frame. */
function speedAt(keys: { f: number; x: number }[], f: number): number {
  const a = keyLerp(keys, Math.max(0, f - 24));
  const b = keyLerp(keys, f + 24);
  return Math.abs(b.x - a.x) / 48;
}

export function poseFrame(frame: number, refs: CatRefs, camera: THREE.PerspectiveCamera) {
  const f = frame;
  const line = lineAt(LINES, f);
  const catM = mouthVal(MOUTH, "cat", f);
  const dogM = mouthVal(MOUTH, "dog", f);
  const henM = mouthVal(MOUTH, "chicken", f);
  // pemetaan segmen -> speaker ASLI dari segments.json (N/K/A/Y; Y = ayam Cici):
  // s1 NNKNKNAKAN · s2 NYKNAKNAKYNKAY · s3 NKAYKNAYKANNY · s4 NKAYNKAYNKAN · s5 KNKAYNNKNN
  const SEG_SP = "NNKNKNAKAN" + "NYKNAKNAKYNKAY" + "NKAYKNAYKANNY" + "NKAYNKAYNKAN" + "KNKAYNNKNN";
  const curSp = line >= 0 ? SEG_SP[line] : "";

  // ---- cat (Miko) -----------------------------------------------------------
  const ca = keyLerp(CAT_KEYS, f);
  const caSpeed = speedAt(CAT_KEYS, f);
  const catExcited = line === 2 || line === 4 || line === 49 || line === 51 || line === 56 ? 1 : 0; // menemukan / penutup
  const sneak = f >= 3158 && f <= 7228 ? 1 : 0; // mengendap diam-diam di s2
  const hop = catExcited * Math.abs(Math.sin(f * 0.3)) * 0.14;
  const runBob = Math.min(1, caSpeed * 6) * Math.abs(Math.sin(f * 0.32)) * 0.09;
  refs.cat.position.set(ca.x, ca.y + hop + runBob, ca.z);
  refs.cat.rotation.y = ca.ry;
  // antisipasi squash sebelum Miko melompat ke petunjuk yang terlewat (f ~4225),
  // stretch saat berlari; badan merendah saat mengendap
  const antic = sstep(4150, 4225, f) * (1 - sstep(4225, 4271, f));
  refs.catBodyG.scale.set(
    1 + 0.07 * Math.min(1, caSpeed * 6) - 0.1 * antic,
    1 - 0.05 * Math.min(1, caSpeed * 6) + 0.08 * antic + 0.02 * Math.sin(f * 0.09) - 0.06 * sneak,
    1,
  );
  refs.catBodyG.position.y = 0.42 + Math.sin(f * 0.09) * 0.02 - 0.05 * sneak;
  refs.catBodyG.rotation.z = -0.05 * Math.min(1, caSpeed * 6);
  // ekor: follow-through — berayun menyusul gerak badan, tegak saat girang
  refs.catTailG.rotation.y = Math.sin(f * 0.09 - 1.0) * 0.22;
  refs.catTailG.rotation.z = 0.15 * catExcited + Math.sin(f * 0.07 - 0.5) * 0.1;
  // telinga: flick sesekali + menyusul gerak kepala
  refs.catEarL.rotation.z = Math.sin(f * 0.11 - 0.6) * 0.08 + (Math.sin(f * 0.021) > 0.96 ? 0.15 : 0);
  refs.catEarR.rotation.z = -Math.sin(f * 0.11 - 1.1) * 0.08;
  // kumis: follow-through — bergetar tertinggal dari gerak kepala
  refs.catWhiskL.rotation.z = Math.sin(f * 0.11 - 1.2) * 0.1;
  refs.catWhiskR.rotation.z = -Math.sin(f * 0.11 - 0.7) * 0.1;
  // rahang + angguk saat bicara; mengangguk kecil saat mendengarkan
  refs.catJawG.rotation.z = -catM * 0.5;
  refs.catHeadG.rotation.z = Math.sin(f * 0.5) * 0.05 * catM
    + (curSp !== "" && curSp !== "K" ? Math.sin(f * 0.06) * 0.04 : 0);
  refs.catHeadG.rotation.y = Math.sin(f * 0.06) * 0.04;
  applyBlink(refs.catEyeL, refs.catEyeR, f, 33, 130);

  // ---- dog (Bono) -----------------------------------------------------------
  const do_ = keyLerp(DOG_KEYS, f);
  const doSpeed = speedAt(DOG_KEYS, f);
  const dogExcited = (f >= 10989 && f <= 14410) || f >= 15261 ? 1 : 0; // s4 bersemangat + penutup
  const sniffing = f >= 3158 && f <= 7228 ? 1 : 0; // mengendus jejak di s2
  const dogBob = Math.min(1, doSpeed * 6) * Math.abs(Math.sin(f * 0.3)) * 0.12;
  refs.dog.position.set(do_.x, do_.y + dogBob, do_.z);
  refs.dog.rotation.y = do_.ry;
  refs.dogBodyG.rotation.z = 0.04 * Math.sin(f * 0.08) + 0.04 * Math.min(1, doSpeed * 6) * Math.sin(f * 0.3);
  refs.dogBodyG.position.y = 0.5 + Math.sin(f * 0.09 + 1.0) * 0.02 - 0.06 * sniffing;
  refs.dogBodyG.scale.set(1 + 0.05 * Math.min(1, doSpeed * 6), 1, 1);
  // telinga PANJANG: follow-through — berayun tertinggal dari gerak kepala/badan
  refs.dogEarL.rotation.z = Math.sin(f * 0.1 - 1.3) * 0.18 + 0.25 * Math.min(1, doSpeed * 6) * Math.sin(f * 0.3 - 0.8);
  refs.dogEarR.rotation.z = -Math.sin(f * 0.1 - 0.7) * 0.18 - 0.25 * Math.min(1, doSpeed * 6) * Math.sin(f * 0.3 - 0.8);
  // ekor: mengibas cepat saat girang, pelan saat tenang
  refs.dogTailG.rotation.y = Math.sin(f * (0.25 + 0.45 * dogExcited)) * (0.3 + 0.25 * dogExcited);
  refs.dogTailG.rotation.z = 0.1 + 0.08 * Math.sin(f * 0.07);
  refs.dogJawG.rotation.z = -dogM * 0.5;
  // kepala menunduk mengendus di s2, angguk saat bicara/mendengarkan
  refs.dogHeadG.rotation.z = Math.sin(f * 0.5) * 0.05 * dogM
    - 0.22 * sniffing * (0.7 + 0.3 * Math.sin(f * 0.15))
    + (curSp !== "" && curSp !== "A" ? Math.sin(f * 0.06 + 2) * 0.04 : 0);
  refs.dogHeadG.rotation.y = Math.sin(f * 0.06 + 1) * 0.04;
  applyBlink(refs.dogEyeL, refs.dogEyeR, f, 60, 140);

  // ---- hen (Cici) -----------------------------------------------------------
  const he = keyLerp(HEN_KEYS, f);
  const heSpeed = speedAt(HEN_KEYS, f);
  const henExcited = line === 31 || line === 53 ? 1 : 0; // mengenali benang (Y) / penutup
  // mematuk: kepala menunduk cepat berirama saat berjalan
  const peck = Math.min(1, heSpeed * 6) * Math.max(0, Math.sin(f * 0.45)) * 0.3;
  const henBob = Math.min(1, heSpeed * 6) * Math.abs(Math.sin(f * 0.35)) * 0.07;
  refs.hen.position.set(he.x, he.y + henBob, he.z);
  refs.hen.rotation.y = he.ry;
  refs.henBodyG.position.y = 0.45 + Math.sin(f * 0.1 + 2.0) * 0.02;
  refs.henBodyG.rotation.z = -0.04 * Math.min(1, heSpeed * 6) + 0.03 * Math.sin(f * 0.08);
  // sayap: mengepak ringan saat girang, menempel saat jalan
  const wingFlap = henExcited * Math.abs(Math.sin(f * 0.35)) * 0.35;
  refs.henWingL.rotation.x = 0.08 + wingFlap;
  refs.henWingR.rotation.x = -0.08 - wingFlap;
  // jambul: follow-through menyusul gerak badan
  refs.henCombG.rotation.z = Math.sin(f * 0.11 - 0.9) * 0.12;
  refs.henCombG.rotation.x = Math.sin(f * 0.09 - 0.4) * 0.08;
  // ekor: follow-through menyusul gerak badan
  refs.henTailG.rotation.y = Math.sin(f * 0.09 - 1.1) * 0.12;
  refs.henTailG.rotation.z = Math.sin(f * 0.07 - 0.4) * 0.06;
  refs.henJawG.rotation.z = -henM * 0.5;
  refs.henHeadG.rotation.z = Math.sin(f * 0.5) * 0.05 * henM - peck
    + (curSp !== "" && curSp !== "Y" ? Math.sin(f * 0.06 + 4) * 0.04 : 0);
  refs.henHeadG.rotation.y = Math.sin(f * 0.06 + 2) * 0.04;
  applyBlink(refs.henEyeL, refs.henEyeR, f, 77, 135);

  // ---- anak ayam (s5, di sarang) --------------------------------------------
  const chicksOn = f >= 14435;
  refs.chick1.visible = chicksOn;
  refs.chick2.visible = chicksOn;
  if (chicksOn) {
    // melompat-lompat kecil kegirangan + mematuk
    refs.chick1.position.y = 0.9 + Math.abs(Math.sin(f * 0.25)) * 0.12;
    refs.chick1.rotation.z = Math.sin(f * 0.2) * 0.08;
    refs.chick1.rotation.y = Math.sin(f * 0.05) * 0.3;
    refs.chick2.position.y = 0.9 + Math.abs(Math.sin(f * 0.25 + 1.5)) * 0.12;
    refs.chick2.rotation.z = -Math.sin(f * 0.2 + 0.8) * 0.08;
    refs.chick2.rotation.y = Math.sin(f * 0.05 + 2) * 0.3;
  }

  // ---- gulungan benang ------------------------------------------------------
  const ba = keyLerp(BALL_KEYS, f);
  refs.ballG.visible = f >= 14435; // hilang s1–s4, ditemukan di s5
  refs.ballG.position.set(ba.x, ba.y, ba.z);
  refs.ballMesh.rotation.y = f * 0.01;

  // ---- benang: jejak selalu terlihat; lilitan sarang hanya s5
  refs.threadG.visible = true;
  refs.nestThreadG.visible = f >= 14435;

  // ---- environment ----------------------------------------------------------
  swayFlowers(refs.flowers, f, 0.06);
  driftClouds(refs.clouds, f, 0.0022);
  // kupu-kupu: jalur melayang lembut + kepak
  const b1x = -1 + Math.sin(f * 0.008) * 1.6;
  const b1y = 1.6 + Math.sin(f * 0.03) * 0.3;
  const b1z = 0.5 + Math.cos(f * 0.006) * 0.9;
  refs.butterfly1.position.set(b1x, b1y, b1z);
  refs.butterfly1.rotation.y = Math.atan2(Math.cos(f * 0.008) * 1.6 * 0.008, -Math.sin(f * 0.006) * 0.9 * 0.006);
  refs.butterfly1.rotation.z = Math.sin(f * 0.4) * 0.25;
  const b2x = 3.5 + Math.sin(f * 0.007 + 2) * 1.4;
  const b2y = 1.4 + Math.sin(f * 0.025 + 1) * 0.25;
  const b2z = -1.0 + Math.cos(f * 0.005 + 1) * 0.8;
  refs.butterfly2.position.set(b2x, b2y, b2z);
  refs.butterfly2.rotation.y = Math.atan2(Math.cos(f * 0.007 + 2) * 1.4 * 0.007, -Math.sin(f * 0.005 + 1) * 0.8 * 0.005);
  refs.butterfly2.rotation.z = Math.sin(f * 0.4 + 1) * 0.25;
  // kilau penutup: aktif sesudah ketiganya berkumpul di sarang (f 15261)
  pulseSparkles(refs.sparkles, f, f >= 15261);

  // matahari sore: menghangat + membesar di s4–s5
  const warm = sstep(10989, 15913, f);
  (refs.sunMesh.material as THREE.MeshBasicMaterial).color.setHex(0xffd94d).lerp(new THREE.Color("#ff9a3c"), warm);
  refs.sunMesh.scale.setScalar(1 + 0.15 * warm);

  // ---- camera: frame by true extents (landscape) ---------------------------
  let left = Infinity, right = -Infinity;
  const include = (x: number, half: number, on: boolean) => {
    if (!on) return;
    left = Math.min(left, x - half);
    right = Math.max(right, x + half);
  };
  include(ca.x, 1.0, true);
  include(do_.x, 1.5, true);
  include(he.x, 0.9, true);
  include(ba.x, 0.7, refs.ballG.visible);
  // s5 akhir: sarang + semak ikut dibingkai
  if (f >= 14435) { left = Math.min(left, 5.4); right = Math.max(right, 9.6); }
  if (!isFinite(left)) { left = -1; right = 1; }
  const midX = (left + right) / 2;
  // tiga tokoh bersama (s2–s5): margin lebih lega supaya tidak bertumpuk (pelajaran Ep6)
  const z = fitZLand(right - left, (f >= 3158) ? 3.0 : 2.2);
  camera.position.set(midX * 0.85, 1.35 + Math.sin(f * 0.015) * 0.05, z);
  camera.lookAt(midX * 0.9, 0.55, 0);
}
