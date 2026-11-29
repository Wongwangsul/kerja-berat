import * as THREE from "three";
import { PenguinRefs } from "./world";
import {
  sstep, lerp, keyLerp, lineAt, mouthVal, applyBlink, pulseSparkles,
  driftClouds,
} from "../../shared/kit";
import timing from "./timing.json";

const LINES = timing.lines;
const MOUTH = timing.mouth as unknown as Record<string, number[]>;

// Scene boundaries (frames, timing ASLI dari ~/workspace/proyek/panggung-satwa-ep7/timing.json,
// total 16615 frame = 553,8 dtk; dipetakan piecewise-linear per-line dari provisional 17916 frame):
//  s1_bola    12–3248    (seg 0–9)   Pipi menemukan bola es, Selo datang, Kira menukik
//  s2_bahaya  3274–6718  (seg 10–23) bola menggelinding ke retakan es, ketiganya panik
//  s3_rencana 6743–10275 (seg 24–36) rencana tim: dorong pelan, tahan, awasi
//  s4_selamat 10300–13582 (seg 37–48) permainan tim di lapangan es rata, cahaya hangat
//  s5_penanda 13607–16554 (seg 49–58) bola di atas batu es tinggi, penanda jalur pulang
//  tail sampai 16614 (TOTAL_FRAMES)

export const TOTAL_FRAMES = timing.frames;

// ---- keyframes (x, y, z, ry) — ry 0 = menghadap +x (kanan), π = menghadap −x,
// ry −π/2 = menghadap kamera
const PENGUIN_KEYS = [
  { f: 0, x: -3.2, y: 0, z: 0.2, ry: 0 },
  { f: 518, x: -2.6, y: 0, z: 0.2, ry: 0 },   // menemukan bola (line 1)
  { f: 938, x: -2.0, y: 0, z: 0.3, ry: 0 },   // girang "Lihat! Bola es!" (line 2)
  { f: 1217, x: -1.2, y: 0, z: 0.3, ry: 0 },  // mendorong bola (line 3)
  { f: 1579, x: -0.4, y: 0, z: 0.4, ry: 0 },  // mengejar bola (line 4)
  { f: 2181, x: 0.6, y: 0, z: 0.2, ry: 0 },   // Selo datang, Pipi waspada (line 6)
  { f: 2718, x: 1.2, y: 0, z: 0.0, ry: 0 },
  { f: 3248, x: 1.6, y: 0, z: -0.2, ry: 0 },
  { f: 3832, x: 3.4, y: 0, z: 0.5, ry: 0 },  // mendorong terlalu keras (line 13) — PALING DEPAN (fix1)
  { f: 4091, x: 4.6, y: 0, z: 0.5, ry: 0 },  // panik di tepi retakan (line 14)
  { f: 5077, x: 4.2, y: 0, z: 0.7, ry: Math.PI }, // berdebat, hadap Selo/Kira
  { f: 5965, x: 4.0, y: 0, z: 0.6, ry: Math.PI },
  { f: 6718, x: 4.0, y: 0, z: 0.6, ry: Math.PI },
  { f: 7112, x: 4.4, y: 0, z: 0.7, ry: 0 },  // di belakang bola, dorong pelan (s3)
  { f: 8147, x: 3.6, y: 0, z: 0.8, ry: 0 },
  { f: 9361, x: 2.6, y: 0, z: 0.7, ry: 0 },
  { f: 10275, x: 2.2, y: 0, z: 0.0, ry: 0 },
  { f: 10666, x: 0.4, y: 0, z: 0.2, ry: 0 },  // permainan tim (s4)
  { f: 11533, x: -0.6, y: 0, z: 0.4, ry: 0 },
  { f: 12451, x: 0.2, y: 0, z: 0.0, ry: 0 },
  { f: 13582, x: 0.0, y: 0, z: 0.2, ry: 0 },
  { f: 14095, x: -3.0, y: 0, z: -1.6, ry: Math.PI }, // berjalan ke batu penanda (s5)
  { f: 14881, x: -6.0, y: 0, z: -2.2, ry: Math.PI }, // fix1: lebih kanan+depan dari Selo
  { f: 15618, x: -6.6, y: 0, z: -2.4, ry: -Math.PI / 2 }, // penutup: hadap kamera
  { f: 16614, x: -6.6, y: 0, z: -2.4, ry: -Math.PI / 2 },
];

const SEALION_KEYS = [
  { f: 0, x: 9.0, y: 0, z: -1.0, ry: Math.PI }, // (tersembunyi s1 awal)
  { f: 2181, x: 5.2, y: 0, z: -0.8, ry: Math.PI }, // Selo masuk (line 6)
  { f: 2718, x: 3.8, y: 0, z: -0.8, ry: Math.PI },
  { f: 3248, x: 3.4, y: 0, z: -0.7, ry: Math.PI },
  { f: 3832, x: 5.8, y: 0, z: -0.7, ry: Math.PI },  // memperingatkan retakan (line 14) — fix1+fix2: kanan, lolos dari Pipi
  { f: 4499, x: 6.0, y: 0, z: -0.5, ry: -Math.PI / 2 },  // fix3: hadap kamera (kepala lolos)
  { f: 5603, x: 5.6, y: 0, z: -0.6, ry: -Math.PI / 2 },  // fix3: hadap kamera
  { f: 6718, x: 4.6, y: 0, z: -0.6, ry: Math.PI },
  { f: 7321, x: 6.2, y: 0, z: -0.6, ry: -Math.PI / 2 },  // menahan di sisi kanan (s3) — fix3: hadap kamera
  { f: 8490, x: 5.4, y: 0, z: -0.5, ry: -Math.PI / 2 },  // fix3: hadap kamera
  { f: 9731, x: 4.6, y: 0, z: -0.6, ry: -Math.PI / 2 },  // fix3: hadap kamera
  { f: 10275, x: 3.0, y: 0, z: -0.6, ry: Math.PI },
  { f: 10903, x: 2.6, y: 0, z: -0.6, ry: Math.PI }, // giliran mendorong (s4)
  { f: 12134, x: 1.8, y: 0, z: -0.4, ry: Math.PI },
  { f: 12977, x: 2.2, y: 0, z: -0.5, ry: Math.PI },
  { f: 13582, x: 2.2, y: 0, z: -0.5, ry: Math.PI },
  { f: 14372, x: -4.5, y: 0, z: -2.2, ry: Math.PI }, // ke batu penanda (s5)
  { f: 15220, x: -9.0, y: 0, z: -3.4, ry: Math.PI }, // fix1: lebih kiri+belakang dari Pipi
  { f: 15874, x: -9.0, y: 0, z: -3.4, ry: -Math.PI / 2 },
  { f: 16614, x: -9.0, y: 0, z: -3.4, ry: -Math.PI / 2 },
];

const SEAGULL_KEYS = [
  { f: 0, x: 2.0, y: 4.5, z: -3.0, ry: 0 },    // (tersembunyi s1)
  { f: 3274, x: 1.5, y: 3.2, z: -2.0, ry: 0 }, // Kira menukik masuk (line 10)
  { f: 3512, x: 2.2, y: 2.4, z: -1.2, ry: 0 }, // menukik "Bola berkilau!" (line 11)
  { f: 4091, x: 5.5, y: 2.6, z: -1.8, ry: 0 }, // di atas retakan (s2)
  { f: 5077, x: 5.0, y: 2.2, z: -0.8, ry: 0 },
  { f: 5965, x: 5.8, y: 2.8, z: -1.5, ry: 0 },
  { f: 6718, x: 5.8, y: 2.8, z: -1.5, ry: 0 },
  { f: 7613, x: 5.2, y: 1.6, z: -0.6, ry: 0 }, // terbang rendah mengawasi (s3)
  { f: 8704, x: 4.2, y: 1.5, z: -0.2, ry: 0 },
  { f: 9731, x: 3.2, y: 1.6, z: -0.4, ry: 0 },
  { f: 10275, x: 2.8, y: 1.6, z: -0.2, ry: 0 },
  { f: 11308, x: 1.0, y: 1.4, z: 0.6, ry: 0 }, // tangkap bola rendah (line 41, s4)
  { f: 12718, x: 0.2, y: 1.3, z: 0.4, ry: 0 },
  { f: 13582, x: 0.6, y: 1.5, z: 0.5, ry: 0 },
  { f: 14636, x: -4.0, y: 2.2, z: -3.0, ry: Math.PI }, // terbang ke batu (s5)
  { f: 15220, x: -6.2, y: 1.8, z: -3.6, ry: Math.PI },
  { f: 15874, x: -6.4, y: 1.6, z: -3.4, ry: -Math.PI / 2 },
  { f: 16614, x: -6.4, y: 1.6, z: -3.4, ry: -Math.PI / 2 },
];

// bola es: (x, y, z) — y 0,45 saat menggelinding di es, naik ke puncak batu di s5
const BALL_KEYS = [
  { f: 0, x: -2.2, y: 0.45, z: 0.3 },
  { f: 938, x: -1.8, y: 0.45, z: 0.3 },
  { f: 1217, x: -1.0, y: 0.45, z: 0.3 },  // Pipi mendorong (line 3)
  { f: 1579, x: 0.0, y: 0.45, z: 0.35 },  // menggelinding dikejar (line 4)
  { f: 2181, x: 0.8, y: 0.45, z: 0.2 },
  { f: 3248, x: 1.8, y: 0.45, z: 0.0 },
  { f: 3832, x: 3.6, y: 0.45, z: -0.4 },  // didorong terlalu keras (line 13)
  { f: 4091, x: 5.6, y: 0.45, z: -0.5 },  // meluncur ke retakan (line 14) — fix3: lebih depan
  { f: 4499, x: 6.4, y: 0.45, z: -0.3 },  // berhenti di tepi retakan (fix1+fix3: lebih depan)
  { f: 6718, x: 6.4, y: 0.45, z: -0.3 },  // fix3: lebih depan
  { f: 7112, x: 5.8, y: 0.45, z: -0.3 },  // didorong pelan kembali (s3)
  { f: 8147, x: 4.6, y: 0.45, z: 0.0 },
  { f: 9361, x: 3.4, y: 0.45, z: 0.1 },
  { f: 10275, x: 2.8, y: 0.45, z: 0.0 },
  { f: 10666, x: 1.2, y: 0.45, z: 0.2 },  // Pipi -> Selo (s4)
  { f: 10903, x: 2.4, y: 0.45, z: -0.2 }, // Selo mendorong (line 39)
  { f: 11308, x: 1.0, y: 0.45, z: 0.4 },  // Kira menangkap rendah, meletakkan (line 41)
  { f: 11533, x: 0.2, y: 0.45, z: 0.3 },
  { f: 12134, x: 2.0, y: 0.45, z: -0.1 },
  { f: 12977, x: 1.2, y: 0.45, z: 0.2 },
  { f: 13582, x: 0.8, y: 0.45, z: 0.1 },
  { f: 13786, x: -1.5, y: 0.45, z: -0.8 }, // didorong ke batu penanda (s5)
  { f: 14095, x: -4.5, y: 0.45, z: -2.0 },
  { f: 14881, x: -7.0, y: 0.45, z: -3.4 },
  { f: 15618, x: -8.2, y: 2.95, z: -4.2 }, // diletakkan di puncak batu es
  { f: 16614, x: -8.2, y: 2.95, z: -4.2 },
];

/** Landscape fit: visible width at distance z (fov 42, 16:9) ≈ z * 1.3647. */
function fitZLand(spread: number, margin = 1.2, zMin = 7.0, zMax = 14): number {
  return Math.max(zMin, Math.min(zMax, (spread + margin) / 1.3647));
}

/** Kecepatan gerak (untuk bob lari): |Δx| per 48 frame. */
function speedAt(keys: { f: number; x: number }[], f: number): number {
  const a = keyLerp(keys, Math.max(0, f - 24));
  const b = keyLerp(keys, f + 24);
  return Math.abs(b.x - a.x) / 48;
}

export function poseFrame(frame: number, refs: PenguinRefs, camera: THREE.PerspectiveCamera) {
  const f = frame;
  const line = lineAt(LINES, f);
  const penM = mouthVal(MOUTH, "penguin", f);
  const seaM = mouthVal(MOUTH, "sealion", f);
  const gulM = mouthVal(MOUTH, "seagull", f);
  // pemetaan segmen -> speaker (dari segments.json: N/P/A/C)
  const SEG_SP: string[] = ["N","N","P","N","P","N","A","P","A","N","N","C","P","N","A","C","N","P","A","C","N","P","A","C","N","P","A","C","P","N","A","C","P","A","N","N","C","N","P","A","P","C","P","N","A","P","C","A","N","P","N","P","A","C","N","N","P","N","N"];
  const curSp = line >= 0 ? SEG_SP[line] : "";

  // ---- penguin (Pipi) -------------------------------------------------------
  const pe = keyLerp(PENGUIN_KEYS, f);
  const peSpeed = speedAt(PENGUIN_KEYS, f);
  const excited = (line >= 2 && line <= 4) || line === 38 || line === 42 ? 1 : 0; // girang menemukan / main tim
  const panic = line >= 13 && line <= 15 ? 1 : 0; // panik di tepi retakan
  const hop = excited * Math.abs(Math.sin(f * 0.3)) * 0.16;
  const runBob = Math.min(1, peSpeed * 6) * Math.abs(Math.sin(f * 0.32)) * 0.1;
  refs.penguin.position.set(pe.x, pe.y + hop + runBob, pe.z);
  refs.penguin.rotation.y = pe.ry;
  // antisipasi squash sebelum dorongan keras (line 13), stretch saat berlari
  const antic = sstep(3745, 3832, f) * (1 - sstep(3832, 3884, f));
  refs.penguinBodyG.scale.set(
    1 + 0.08 * Math.min(1, peSpeed * 6) - 0.1 * antic,
    1 - 0.05 * Math.min(1, peSpeed * 6) + 0.07 * antic + 0.02 * Math.sin(f * 0.09),
    1,
  );
  refs.penguinBodyG.position.y = 0.55 + Math.sin(f * 0.09) * 0.02 - 0.05 * panic * Math.abs(Math.sin(f * 0.4));
  refs.penguinBodyG.rotation.z = -0.06 * Math.min(1, peSpeed * 6) + 0.05 * panic * Math.sin(f * 0.5);
  // sirip: follow-through — mengepak saat girang/berlari, menyusul gerak badan
  const flapP = Math.sin(f * 0.35) * (0.25 + 0.35 * excited + 0.3 * Math.min(1, peSpeed * 6));
  refs.penguinFlipL.rotation.x = 0.5 + flapP;
  refs.penguinFlipR.rotation.x = -0.5 - flapP;
  // rahang + angguk saat bicara; mengangguk kecil saat mendengarkan
  refs.penguinJawG.rotation.z = -penM * 0.5;
  refs.penguinHeadG.rotation.z = Math.sin(f * 0.5) * 0.05 * penM
    + (curSp !== "" && curSp !== "P" ? Math.sin(f * 0.06) * 0.04 : 0)
    + 0.08 * panic * Math.sin(f * 0.45);
  refs.penguinHeadG.rotation.y = Math.sin(f * 0.06) * 0.04;
  applyBlink(refs.penguinEyeL, refs.penguinEyeR, f, 33, 130);

  // ---- sealion (Selo) -------------------------------------------------------
  const se = keyLerp(SEALION_KEYS, f);
  const seSpeed = speedAt(SEALION_KEYS, f);
  refs.sealion.visible = f >= 2181; // Selo baru muncul di line 6
  // gerakan meluncur: badan naik-turun halus seperti ombak
  const glide = Math.min(1, seSpeed * 6) * Math.abs(Math.sin(f * 0.28)) * 0.12;
  refs.sealion.position.set(se.x, se.y + glide, se.z);
  refs.sealion.rotation.y = se.ry;
  refs.sealionBodyG.rotation.z = 0.05 * Math.sin(f * 0.08) + 0.04 * Math.min(1, seSpeed * 6) * Math.sin(f * 0.28);
  refs.sealionBodyG.position.y = 0.42 + Math.sin(f * 0.09 + 1.0) * 0.02;
  refs.sealionBodyG.scale.set(1 + 0.05 * Math.min(1, seSpeed * 6), 1, 1);
  // sirip depan: mendayung pelan saat bergerak, menahan di s3
  const hold = sstep(6743, 6967, f) * (1 - sstep(10010, 10275, f));
  refs.sealionFlipL.rotation.x = 0.35 + Math.sin(f * 0.25) * 0.25 * Math.min(1, seSpeed * 6) + 0.3 * hold;
  refs.sealionFlipR.rotation.x = -0.35 - Math.sin(f * 0.25 + 0.6) * 0.25 * Math.min(1, seSpeed * 6) - 0.3 * hold;
  // ekor: follow-through menyusul gerak badan
  refs.sealionTailG.rotation.y = Math.sin(f * 0.09 - 1.0) * 0.18;
  refs.sealionTailG.rotation.z = Math.sin(f * 0.07 - 0.5) * 0.08;
  // kumis: follow-through — bergetar tertinggal dari gerak kepala
  refs.sealionWhiskL.rotation.z = Math.sin(f * 0.11 - 1.2) * 0.12;
  refs.sealionWhiskR.rotation.z = -Math.sin(f * 0.11 - 0.7) * 0.12;
  refs.sealionJawG.rotation.z = -seaM * 0.5;
  refs.sealionHeadG.rotation.z = Math.sin(f * 0.5) * 0.05 * seaM
    + (curSp !== "" && curSp !== "A" ? Math.sin(f * 0.06 + 2) * 0.04 : 0);
  refs.sealionHeadG.rotation.y = Math.sin(f * 0.06 + 1) * 0.04;
  applyBlink(refs.sealionEyeL, refs.sealionEyeR, f, 60, 140);

  // ---- seagull (Kira) -------------------------------------------------------
  const gu = keyLerp(SEAGULL_KEYS, f);
  const guSpeed = speedAt(SEAGULL_KEYS, f);
  refs.seagull.visible = f >= 3274; // Kira baru menukik di line 10
  const flying = gu.y > 1.0 ? 1 : 0;
  const flap = flying * (0.10 + 0.25 * Math.abs(Math.sin(f * 0.32)) + 0.10 * Math.min(1, guSpeed * 6));
  const hoverBob = Math.sin(f * 0.12) * 0.08;
  refs.seagull.position.set(gu.x, gu.y + hoverBob * flying, gu.z);
  refs.seagull.rotation.y = gu.ry;
  refs.seagullBodyG.rotation.z = 0.08 * Math.sin(f * 0.1) - 0.12 * flying * Math.min(1, guSpeed * 6);
  refs.seagullBodyG.position.y = Math.sin(f * 0.11 + 2.0) * 0.02;
  // sayap: mengepak RINGAN di dekat horizontal (putaran 1: kepak 0,45+0,4
  // mengangkat sayap tegak jadi "telinga"/tumpukan piring di atas badan) —
  // ujung sayap sedikit ke bawah saat diam, naik pelan saat mengepak
  refs.seagullWingL.rotation.x = 0.12 - flap - Math.sin(f * 0.32 - 0.8) * 0.05;
  refs.seagullWingR.rotation.x = -0.12 + flap + Math.sin(f * 0.32 - 0.8) * 0.05;
  // ekor: follow-through menyusul gerak badan
  refs.seagullTailG.rotation.y = Math.sin(f * 0.09 - 1.1) * 0.12;
  refs.seagullTailG.rotation.z = Math.sin(f * 0.07 - 0.4) * 0.06;
  refs.seagullJawG.rotation.z = -gulM * 0.5;
  refs.seagullHeadG.rotation.z = Math.sin(f * 0.5) * 0.05 * gulM
    + (curSp !== "" && curSp !== "C" ? Math.sin(f * 0.06 + 4) * 0.04 : 0);
  refs.seagullHeadG.rotation.y = Math.sin(f * 0.06 + 2) * 0.04;
  applyBlink(refs.seagullEyeL, refs.seagullEyeR, f, 77, 135);

  // ---- bola es --------------------------------------------------------------
  const ba = keyLerp(BALL_KEYS, f);
  refs.ballG.position.set(ba.x, ba.y, ba.z);
  // menggelinding: berputar seiring gerak x (di es), berkilau berdenyut halus
  refs.ballMesh.rotation.z = -ba.x * 2.2;
  refs.ballMesh.rotation.x = ba.z * 1.4;
  const glintPulse = 0.8 + 0.35 * Math.abs(Math.sin(f * 0.1));
  refs.ballGlint.scale.setScalar(glintPulse);

  // ---- environment ----------------------------------------------------------
  // salju jatuh ringan sepanjang episode
  refs.snowG.children.forEach((c, i) => {
    const t = ((f * 0.011 + i * 0.37) % 1);
    c.position.set(
      -11 + ((i * 0.61) % 1) * 22 + Math.sin(f * 0.02 + i) * 0.4,
      6.5 - t * 6.5,
      -6 + (i % 7) * 1.6,
    );
  });
  // laut bergerak halus di latar
  refs.seaG.position.y = -0.08 + Math.sin(f * 0.02) * 0.02;
  // koloni: penguin latar bergoyang pelan (hidup, bukan patung)
  refs.colonyG.children.forEach((c, i) => {
    c.rotation.z = Math.sin(f * 0.05 + i * 1.3) * 0.03;
    c.position.y = Math.abs(Math.sin(f * 0.04 + i * 0.9)) * 0.03;
  });
  driftClouds(refs.clouds, f, 0.0022);
  // kilau penutup: aktif sesudah bola diletakkan di batu (f16843)
  pulseSparkles(refs.sparkles, f, f >= 15618);

  // matahari sore: menghangat + membesar di s4–s5
  const warm = sstep(10300, 16256, f);
  (refs.sunMesh.material as THREE.MeshBasicMaterial).color.setHex(0xffd94d).lerp(new THREE.Color("#ff9a3c"), warm);
  refs.sunMesh.scale.setScalar(1 + 0.15 * warm);

  // ---- camera: frame by true extents (landscape) ---------------------------
  let left = Infinity, right = -Infinity;
  const include = (x: number, half: number, on: boolean) => {
    if (!on) return;
    left = Math.min(left, x - half);
    right = Math.max(right, x + half);
  };
  include(pe.x, 0.9, true);
  include(se.x, 1.4, refs.sealion.visible);
  include(gu.x, 1.1, refs.seagull.visible);
  include(ba.x, 0.6, true);
  // s5 akhir: batu penanda ikut dibingkai
  if (f >= 14881) { left = Math.min(left, -9.6); right = Math.max(right, -6.4); }
  if (!isFinite(left)) { left = -1; right = 1; }
  const midX = (left + right) / 2;
  // tiga tokoh bersama (s2–s5): margin lebih lega supaya tidak bertumpuk (pelajaran Ep6)
  const z = fitZLand(right - left, (f >= 3274) ? 2.6 : 1.2);
  camera.position.set(midX * 0.85, 1.35 + Math.sin(f * 0.015) * 0.05, z);
  camera.lookAt(midX * 0.9, 0.55, 0);
}
