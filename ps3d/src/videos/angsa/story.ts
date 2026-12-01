import * as THREE from "three";
import { AngsaRefs } from "./world";
import {
  sstep, lerp, keyLerp, lineAt, mouthVal, applyBlink,
  driftClouds, pulseSparkles, frameExtent,
} from "../../shared/kit";
import timing from "./timing.json";

const LINES = timing.lines;
const MOUTH = timing.mouth as unknown as Record<string, number[]>;
const L = (i: number) => LINES[i];
const END = timing.frames;

// Beats (giliran bicara, dari timing.json):
//  0  establishing: langit senja, Angsa putih di kiri, Burung Hantu
//     cokelat di kanan, bulan sabit kanan atas; Angsa membuka dengan
//     fakta bulu sayap peredam + ajakan formasi rapi
//  1  Burung Hantu terbang senyap ke posisi belakang, memberi aba-aba
//     dengan sayap; Angsa mengangguk, bersiap mengepak
//  2  Angsa mengepak terlalu cepat ke kanan, formasi berantakan —
//     tubuh menegang, kepala menoleh ke Burung Hantu
//  3  Angsa diam melayang lesu; Burung Hantu mengangkat sayap memberi
//     isyarat tenang, mendekat menenangkan
//  4  Angsa menengadah ke arah bulan, gelisah; Burung Hantu mulai
//     menghitung dengan anggukan
//  5  Keduanya mengepak seirama — satu, dua, kepak! — membentuk
//     formasi rapi melayang ke arah bulan; kilau penutup, berdampingan

// ATURAN KERAS (pelajaran 25–26 Nov): arah hadap SELALU searah gerak —
// setiap perubahan arah PUTAR DI TEMPAT dulu, baru bergerak; target interaksi
// dijangkau KEPALA, bukan badan yang menembus; tokoh yang berbicara menghadap
// kamera/penonton (ry -π/4 = 3/4 ke kamera), tidak pernah membelakangi kamera;
// putaran 180° lewat sisi kamera (ry lewat -π/2). Angsa & Burung Hantu
// menghadap +x pada ry=0; ry=-π = menghadap -x.

const RY = -Math.PI / 4; // 3/4 ke kamera, searah terbang (+x)

// Angsa: kiri → bersiap (1) → melesat cepat ke kanan, berantakan (2) →
// melayang lesu (3) → menengadah ke bulan (4) → kepak seirama ke bulan (5).
// JARAK: angsa SELALU ≥1,8 unit dari burung hantu (sumbu x) — jangan
// pernah menempel/ menutupi burung hantu (pelajaran ronde QC 1).
const SWAN_KEYS = [
  { f: 0, x: -2.4, y: 3.6, ry: RY },
  { f: L(1).f0, x: -2.1, y: 3.6, ry: RY },
  { f: L(1).f1, x: -1.9, y: 3.7, ry: RY },
  { f: L(2).f0, x: -1.7, y: 3.8, ry: RY },      // antisipasi: jongkok sebelum melesat
  { f: L(2).f0 + 50, x: 0.2, y: 4.0, ry: RY },  // melesat cepat ke kanan
  { f: L(2).f1, x: 0.4, y: 3.7, ry: RY },       // kebablasan, menegang
  { f: L(3).f0 + 40, x: -0.6, y: 3.5, ry: RY }, // hanyut kembali, lesu
  { f: L(3).f1, x: -0.6, y: 3.5, ry: RY },
  { f: L(4).f0 + 30, x: -0.6, y: 3.5, ry: RY }, // menengadah ke bulan
  { f: L(4).f1, x: -0.4, y: 3.6, ry: RY },
  { f: L(5).f0 + 60, x: 0.4, y: 4.0, ry: RY },  // hitungan: mulai seirama
  { f: L(5).f0 + 140, x: 1.1, y: 4.4, ry: RY }, // seirama menuju bulan
  { f: L(5).f1 - 40, x: 1.5, y: 4.7, ry: RY },  // formasi rapi, berdampingan
  { f: END, x: 1.5, y: 4.7, ry: RY },
];
// Burung Hantu: kanan → geser ke posisi belakang memberi aba-aba (1) →
// menjauh ke kanan-atas saat Angsa melesat (2) → mendekat menenangkan (3)
// → menghitung dengan anggukan (4) → kepak seirama ke bulan (5).
// Selalu di kanan-atas Angsa, jarak x ≥1,8, beda tinggi ≥0,5.
const OWL_KEYS = [
  { f: 0, x: 1.6, y: 4.4, z: 0.2, ry: RY },
  { f: L(1).f0, x: 1.4, y: 4.5, z: -0.2, ry: RY },
  { f: L(1).f1, x: 1.2, y: 4.7, z: -0.5, ry: RY }, // posisi belakang, aba-aba
  { f: L(2).f0, x: 1.6, y: 4.8, z: -0.4, ry: RY },
  { f: L(2).f1, x: 2.6, y: 5.0, z: -0.3, ry: RY }, // menghindar ke kanan-atas
  { f: L(3).f0 + 40, x: 1.8, y: 4.8, z: -0.2, ry: RY }, // mendekat menenangkan
  { f: L(3).f1, x: 1.6, y: 4.8, z: -0.1, ry: RY },
  { f: L(4).f0 + 30, x: 1.5, y: 4.9, z: 0, ry: RY },    // mulai menghitung
  { f: L(4).f1, x: 1.6, y: 4.9, z: 0, ry: RY },
  { f: L(5).f0 + 60, x: 2.2, y: 5.1, z: 0.1, ry: RY },  // satu, dua, kepak!
  { f: L(5).f0 + 140, x: 2.9, y: 5.3, z: 0.1, ry: RY },
  { f: L(5).f1 - 40, x: 3.6, y: 5.4, z: 0.15, ry: RY }, // berdampingan ke bulan
  { f: END, x: 3.6, y: 5.4, z: 0.15, ry: RY },
];

export function poseFrame(frame: number, refs: AngsaRefs, camera: THREE.PerspectiveCamera) {
  const f = frame;
  const line = lineAt(LINES, f);
  const swanM = mouthVal(MOUTH, "swan", f);
  const owlM = mouthVal(MOUTH, "owl", f);

  // ---- fase gerak ----------------------------------------------------------
  // Angsa melesat (line 2): tegang + goyah; lesu (line 3); menengadah (4);
  // hitungan Burung Hantu (4 akhir); kepak seirama (5).
  const rush = sstep(L(2).f0 + 20, L(2).f0 + 45, f) * (1 - sstep(L(2).f0 + 70, L(2).f0 + 110, f));
  const tense = sstep(L(2).f0 + 50, L(2).f0 + 80, f) * (1 - sstep(L(3).f0 + 10, L(3).f0 + 50, f));
  const droop = sstep(L(3).f0 + 20, L(3).f0 + 60, f) * (1 - sstep(L(4).f0 + 20, L(4).f0 + 60, f));
  const lookUp = sstep(L(4).f0 + 10, L(4).f0 + 45, f) * (1 - sstep(L(4).f0 + 60, L(4).f0 + 95, f));
  const calm = sstep(L(3).f0 + 20, L(3).f0 + 55, f) * (1 - sstep(L(3).f1 - 30, L(3).f1, f));
  const counting = sstep(L(4).f0 + 40, L(4).f0 + 70, f) * (1 - sstep(L(5).f0 + 60, L(5).f0 + 90, f));
  const inSync = sstep(L(5).f0 + 60, L(5).f0 + 100, f);
  const anticipate = sstep(L(2).f0 - 25, L(2).f0, f) * (1 - sstep(L(2).f0, L(2).f0 + 25, f));
  const nod = line === 1 ? Math.sin((f - L(1).f0) * 0.35) * 0.12 * sstep(L(1).f0, L(1).f0 + 20, f) : 0;

  // ---- angsa ---------------------------------------------------------------
  const swan = keyLerp(SWAN_KEYS, f);
  const flyBob = Math.sin(f * 0.3) * 0.07;
  refs.swan.position.set(swan.x, swan.y + flyBob, 0);
  refs.swan.rotation.y = swan.ry;
  // badan: jongkok antisipasi sebelum melesat, tegang saat melesat,
  // menunduk lesu (3), napas halus; squash sebelum melesat, stretch saat terbang
  const breathe = Math.sin(f * 0.07) * 0.02;
  refs.swanBodyG.scale.set(1 + 0.08 * anticipate - 0.03, 1 - 0.1 * anticipate + 0.05 - 0.06 * droop, 1);
  refs.swanBodyG.position.y = breathe - 0.05 * droop - 0.04 * anticipate;
  refs.swanBodyG.rotation.z = 0.14 * rush * Math.sin(f * 0.6) - 0.1 * droop + Math.sin(f * 0.1) * 0.02;
  // leher: menjulur saat bicara/ajakan, menekuk lesu (3), menengadah ke bulan (4)
  refs.swanNeckG.rotation.z = -0.12 * droop + 0.18 * lookUp + 0.06 * swanM
    + Math.sin(f * 0.05) * 0.02;
  refs.swanNeckG.rotation.y = -0.2 * lookUp;
  // sayap: kepak kuat saat terbang, SANGAT cepat saat melesat (line 2),
  // melambat lesu (3), SEIRAMA dengan Burung Hantu di penutup (5)
  const syncFlap = 0.5 * Math.sin(f * 0.5);
  const fastFlap = 0.55 * Math.sin(f * 0.95);
  const normalFlap = 0.5 * Math.sin(f * 0.55);
  const flap = inSync > 0.5 ? syncFlap
    : rush > 0.4 ? fastFlap
    : normalFlap * (1 - 0.45 * droop);
  const flapAmp = 0.55 + 0.15 * rush + 0.1 * swanM;
  refs.swanWingL.rotation.x = flapAmp * flap + 0.25 * droop;
  refs.swanWingR.rotation.x = -flapAmp * flap - 0.25 * droop;
  // ekor: follow-through — menyusul gerak badan, berkibar saat terbang
  refs.swanTailG.rotation.z = 0.2 * Math.sin(f * 0.5) + Math.sin(f * 0.12) * 0.08;
  refs.swanTailG.rotation.y = Math.sin(f * 0.1) * 0.15;
  // kaki: menekuk saat terbang
  refs.swanLegL.rotation.z = 0.5;
  refs.swanLegR.rotation.z = 0.5;
  // kepala: angguk saat bicara, menoleh ke Burung Hantu saat tegang (2),
  // menunduk lesu (3), menengadah ke bulan (4)
  refs.swanHeadG.rotation.z = -0.35 * droop + 0.3 * lookUp - 0.25 * tense
    + Math.sin(f * 0.45) * 0.035 * swanM + nod + Math.sin(f * 0.05) * 0.02;
  refs.swanHeadG.rotation.y = 0.35 * tense + Math.sin(f * 0.04) * 0.08;
  refs.swanBeakLowG.rotation.z = -swanM * 0.45;
  applyBlink(refs.swanEyeL, refs.swanEyeR, f, 60, 120);

  // ---- burung hantu --------------------------------------------------------
  const owl = keyLerp(OWL_KEYS, f);
  const hoverBob = Math.sin(f * 0.22) * 0.09 + Math.sin(f * 0.09) * 0.05;
  refs.owl.position.set(owl.x, owl.y + hoverBob, owl.z);
  refs.owl.rotation.y = owl.ry;
  // badan: condong memberi aba-aba (1), tegak menenangkan (3), napas halus;
  // terbang senyap = kepak pelan dan lebar, nyaris tanpa suara
  refs.owlBodyG.rotation.z = -0.08 * sstep(L(1).f0, L(1).f0 + 40, f)
    * (1 - sstep(L(1).f1 - 20, L(1).f1, f)) + 0.05 * calm + Math.sin(f * 0.1) * 0.02;
  refs.owlBodyG.rotation.y = Math.sin(f * 0.05) * 0.05;
  refs.owlBodyG.position.y = Math.sin(f * 0.11) * 0.03;
  // sayap: kepak SENYAP pelan terus (burung hantu tidak pernah diam),
  // terangkat memberi isyarat tenang (3), SEIRAMA dengan Angsa di penutup (5)
  const owlFlapSpeed = inSync > 0.5 ? 0.5 : 0.38 + 0.1 * owlM;
  const owlFlapAmp = inSync > 0.5 ? 0.5 : 0.34 + 0.08 * owlM;
  const owlFlap = owlFlapAmp * Math.sin(f * owlFlapSpeed);
  refs.owlWingL.rotation.x = owlFlap + 0.55 * calm;
  refs.owlWingR.rotation.x = -owlFlap - 0.55 * calm;
  // ekor: follow-through halus
  refs.owlTailG.rotation.z = 0.15 * Math.sin(f * 0.4) + Math.sin(f * 0.12) * 0.06;
  refs.owlTailG.rotation.y = Math.sin(f * 0.1) * 0.12;
  // jambul: berkedut mengikuti gerak kepala (follow-through)
  refs.owlTuftL.rotation.z = 0.1 * Math.sin(f * 0.3) + 0.15 * owlM;
  refs.owlTuftR.rotation.z = -0.1 * Math.sin(f * 0.3 + 1.2) + 0.15 * owlM;
  // kaki: menekuk saat terbang
  refs.owlFootL.rotation.z = 0.5;
  refs.owlFootR.rotation.z = 0.5;
  // kepala: angguk menghitung (4: "satu, dua, kepak!"), menunduk memberi
  // isyarat tenang (3), angguk saat bicara
  const countNod = counting * Math.abs(Math.sin((f - (L(4).f0 + 40)) * 0.28)) * 0.22;
  refs.owlHeadG.rotation.z = -0.12 * calm - countNod
    + Math.sin(f * 0.45) * 0.05 * owlM + Math.sin(f * 0.05) * 0.02;
  refs.owlHeadG.rotation.y = Math.sin(f * 0.04 + 2.0) * 0.08;
  refs.owlBeakLowG.rotation.z = -owlM * 0.45;
  applyBlink(refs.owlEyeL, refs.owlEyeR, f, 95, 130);

  // ---- lingkungan ----------------------------------------------------------
  // awan tipis bergerak pelan; bintang berkelip
  driftClouds(refs.clouds, f, 0.0008);
  refs.stars.children.forEach((c) => {
    const ph = (c as THREE.Mesh).userData.phase as number;
    const s = 0.6 + 0.5 * Math.abs(Math.sin(f * 0.05 + ph));
    c.scale.setScalar(s);
  });
  refs.bushes.forEach((b, i) => {
    b.rotation.z = Math.sin(f * 0.03 + i * 1.3) * 0.02;
  });
  // bulan sabit bersinar lembut, sedikit berdenyut
  const glow = 0.06 + 0.03 * Math.abs(Math.sin(f * 0.04));
  (refs.moonGlow.material as THREE.MeshStandardMaterial).opacity = glow;
  // kilau penutup (line 5 akhir): di sekitar kedua burung
  pulseSparkles(refs.sparkles, f, line === 5 && f >= L(5).f1 - 80);

  // ---- kamera: bingkai dari rentang sebenarnya ------------------------------
  const swanL = swan.x - 1.1, swanR = swan.x + 1.1;
  const owlL = owl.x - 1.0, owlR = owl.x + 1.0;
  const left = Math.min(swanL, owlL);
  const right = Math.max(swanR, owlR);
  const { mid: midX, z } = frameExtent(left, right, 0.6, 11, 17);
  const bottomY = 1.6;
  const topY = Math.max(owl.y + hoverBob + 1.0, swan.y + flyBob + 2.2);
  const midY = (topY + bottomY) / 2 - 0.1;
  camera.position.set(midX * 0.95, midY + 0.35 + Math.sin(f * 0.016) * 0.05, z);
  camera.lookAt(midX * 0.97, midY - 0.3, 0);
}
