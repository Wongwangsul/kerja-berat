import * as THREE from "three";
import {
  sph, sphT, cone, cyl, smat,
  groundDisc, makeSparkles, makeEyes, makeClouds, makeBush,
  makeFlowers, makeGrassTufts, rng,
} from "../../shared/kit";

export interface LionRefs {
  lion: THREE.Group; lionBodyG: THREE.Group; lionHeadG: THREE.Group;
  lionJawG: THREE.Group; lionEarL: THREE.Group; lionEarR: THREE.Group;
  lionTailG: THREE.Group; lionManeG: THREE.Group; lionRoarG: THREE.Group;
  lionEyeL: THREE.Mesh; lionEyeR: THREE.Mesh;
  roo: THREE.Group; rooBodyG: THREE.Group; rooHeadG: THREE.Group;
  rooJawG: THREE.Group; rooEarL: THREE.Group; rooEarR: THREE.Group;
  rooTailG: THREE.Group; rooJoeyG: THREE.Group;
  rooEyeL: THREE.Mesh; rooEyeR: THREE.Mesh;
  bear: THREE.Group; bearBodyG: THREE.Group; bearHeadG: THREE.Group;
  bearJawG: THREE.Group; bearEarL: THREE.Group; bearEarR: THREE.Group;
  bearTailG: THREE.Group;
  bearEyeL: THREE.Mesh; bearEyeR: THREE.Mesh;
  caveG: THREE.Group; caveGlow: THREE.Mesh; shadowG: THREE.Group;
  shadowCloud: THREE.Group; rainG: THREE.Group; stormClouds: THREE.Group[];
  clouds: THREE.Group[]; sparkles: THREE.Group; sunMesh: THREE.Mesh;
  flowers: THREE.Group[]; bird1: THREE.Group; bird2: THREE.Group; bird3: THREE.Group;
}

const LION_TAWNY = "#d9a441";
const LION_DARK = "#a86a1e";
const LION_CREAM = "#f2ddb0";
const ROO_TAN = "#c98f4e";
const ROO_DARK = "#a86f36";
const ROO_CREAM = "#f0dcbb";
const BEAR_BROWN = "#6b4a2f";
const BEAR_DARK = "#523722";
const BEAR_CREAM = "#c9a06e";
const ROCK_GREY = "#8a7a63";
const ROCK_DARK = "#6e5f4c";

// ---------------------------------------------------------------- Saka (singa, surai membulat)
function buildLion(): {
  root: THREE.Group;
  refs: Pick<LionRefs, "lionBodyG" | "lionHeadG" | "lionJawG" | "lionEarL" | "lionEarR" | "lionTailG" | "lionManeG" | "lionRoarG" | "lionEyeL" | "lionEyeR">;
} {
  const lion = new THREE.Group();
  const lionBodyG = new THREE.Group();
  lionBodyG.position.set(0, 0.58, 0);
  lion.add(lionBodyG);

  // badan tawny membulat, perut krem
  sph(lionBodyG, LION_TAWNY, 0.5, [0, 0, 0], [1.6, 0.95, 0.9]);
  sph(lionBodyG, LION_CREAM, 0.4, [0.2, -0.14, 0], [1.4, 0.75, 0.8]);

  // kepala + surai BESAR membulat di belakang kepala
  const lionHeadG = new THREE.Group();
  lionHeadG.position.set(0.78, 0.32, 0);
  lionBodyG.add(lionHeadG);
  const lionManeG = new THREE.Group();
  lionManeG.position.set(-0.12, 0.02, 0);
  lionHeadG.add(lionManeG);
  sph(lionManeG, LION_DARK, 0.52, [0, 0, 0], [1, 1, 0.95]);
  // jambul surai: bola-bola kecil di tepi surai supaya siluet membulat bergerigi halus
  [[0.35, 0.35, 0.2], [0.35, 0.35, -0.2], [0.3, -0.4, 0.25], [0.3, -0.4, -0.25],
   [-0.35, 0.3, 0], [-0.4, -0.2, 0.2], [-0.4, -0.2, -0.2], [0.1, 0.48, 0]].forEach(([x, y, z]) => {
    sph(lionManeG, LION_DARK, 0.2, [x, y, z], [1, 1, 1], 0.9);
  });
  sph(lionHeadG, LION_TAWNY, 0.34, [0.08, 0, 0], [1.05, 1, 0.95]);
  sph(lionHeadG, LION_CREAM, 0.2, [0.32, -0.1, 0], [1.3, 0.8, 0.9]);
  sph(lionHeadG, "#4a2c14", 0.08, [0.52, -0.04, 0], [1, 0.85, 0.9], 0.5);
  const { eyeL, eyeR } = makeEyes(lionHeadG, 0.2, 0.12, 0.22, 0.065);
  // rahang bawah BESAR (auman: membuka lebar)
  const lionJawG = new THREE.Group();
  lionJawG.position.set(0.3, -0.26, 0);
  lionHeadG.add(lionJawG);
  sph(lionJawG, LION_CREAM, 0.13, [0.06, -0.02, 0], [1.4, 0.5, 0.85]);

  // telinga bulat kecil di tepi surai, pivot (follow-through)
  const makeEar = (z: number) => {
    const g = new THREE.Group();
    g.position.set(0.02, 0.3, z);
    lionHeadG.add(g);
    sph(g, LION_TAWNY, 0.11, [0, 0, 0], [1, 1, 0.5]);
    sph(g, "#8a5a2a", 0.06, [0.02, 0, 0], [1, 1, 0.5], 0.6);
    return g;
  };
  const lionEarL = makeEar(0.26);
  const lionEarR = makeEar(-0.26);

  // GELOMBANG SUARA auman: 3 cincin di depan moncong, mengembang saat mengaum
  // (tanpa rotasi: bidang cincin menghadap kamera supaya terbaca lingkaran,
  //  bukan batang — pelajaran putaran 1)
  const lionRoarG = new THREE.Group();
  lionRoarG.position.set(0.75, -0.05, 0);
  lionHeadG.add(lionRoarG);
  [0.22, 0.34, 0.46].forEach((r, i) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.03, 8, 32),
      new THREE.MeshBasicMaterial({ color: "#ffe9a8", transparent: true, opacity: 0.85 - i * 0.2 }));
    ring.userData.baseR = r;
    lionRoarG.add(ring);
  });
  lionRoarG.visible = false;

  // kaki kokoh + telapak krem
  [[0.45, 0.18], [0.45, -0.18], [-0.45, 0.18], [-0.45, -0.18]].forEach(([x, z]) => {
    cyl(lionBodyG, LION_TAWNY, 0.1, 0.11, 0.4, [x, -0.42, z]);
    sph(lionBodyG, LION_CREAM, 0.1, [x, -0.6, z], [1.2, 0.6, 1.1], 0.6);
  });

  // ekor panjang + rumbai gelap di ujung, pivot di pangkal (follow-through)
  const lionTailG = new THREE.Group();
  lionTailG.position.set(-0.78, 0.18, 0);
  lionBodyG.add(lionTailG);
  sph(lionTailG, LION_TAWNY, 0.13, [-0.14, 0.1, 0], [1.5, 0.9, 0.9]);
  sph(lionTailG, LION_TAWNY, 0.12, [-0.32, 0.3, 0], [1.3, 1.1, 0.9]);
  sph(lionTailG, LION_DARK, 0.16, [-0.42, 0.52, 0], [1, 1.2, 0.9]);

  return { root: lion, refs: { lionBodyG, lionHeadG, lionJawG, lionEarL, lionEarR, lionTailG, lionManeG, lionRoarG, lionEyeL: eyeL, lionEyeR: eyeR } };
}

// ---------------------------------------------------------------- Kira (kanguru, kantong + anak kecil)
function buildRoo(): {
  root: THREE.Group;
  refs: Pick<LionRefs, "rooBodyG" | "rooHeadG" | "rooJawG" | "rooEarL" | "rooEarR" | "rooTailG" | "rooJoeyG" | "rooEyeL" | "rooEyeR">;
} {
  const roo = new THREE.Group();
  const rooBodyG = new THREE.Group();
  rooBodyG.position.set(0, 0.85, 0);
  roo.add(rooBodyG);

  // badan tegak, perut krem
  sph(rooBodyG, ROO_TAN, 0.42, [0, 0, 0], [0.95, 1.35, 0.85]);
  sph(rooBodyG, ROO_CREAM, 0.32, [0.16, -0.12, 0], [0.9, 1.2, 0.75]);

  // kepala + moncong + hidung gelap
  const rooHeadG = new THREE.Group();
  rooHeadG.position.set(0.22, 0.6, 0);
  rooBodyG.add(rooHeadG);
  sph(rooHeadG, ROO_TAN, 0.26, [0, 0, 0], [1.05, 1, 0.95]);
  sph(rooHeadG, ROO_CREAM, 0.15, [0.2, -0.08, 0], [1.3, 0.8, 0.9]);
  sph(rooHeadG, "#3a2a1c", 0.05, [0.36, -0.02, 0], [1, 0.85, 0.9], 0.5);
  const { eyeL, eyeR } = makeEyes(rooHeadG, 0.14, 0.08, 0.17, 0.055);
  // rahang bawah (bicara)
  const rooJawG = new THREE.Group();
  rooJawG.position.set(0.2, -0.16, 0);
  rooHeadG.add(rooJawG);
  sph(rooJawG, ROO_CREAM, 0.08, [0.05, -0.02, 0], [1.4, 0.5, 0.8]);

  // TELINGA PANJANG tegak: cone ramping, pivot di pangkal (follow-through)
  const makeEar = (z: number) => {
    const g = new THREE.Group();
    g.position.set(-0.02, 0.22, z);
    g.rotation.x = z > 0 ? -0.1 : 0.1;
    rooHeadG.add(g);
    cone(g, ROO_TAN, 0.09, 0.5, [0, 0.22, 0]);
    cone(g, "#e8c49a", 0.05, 0.3, [0.01, 0.2, 0]);
    return g;
  };
  const rooEarL = makeEar(0.13);
  const rooEarR = makeEar(-0.13);

  // KANTONG di perut depan + ANAK KECIL mengintip dari kantong
  sph(rooBodyG, ROO_DARK, 0.24, [0.3, -0.28, 0], [1.1, 1.2, 0.9]);
  sph(rooBodyG, ROO_CREAM, 0.18, [0.34, -0.26, 0], [1, 1.1, 0.8]);
  const rooJoeyG = new THREE.Group();
  rooJoeyG.position.set(0.36, -0.08, 0);
  rooBodyG.add(rooJoeyG);
  sph(rooJoeyG, ROO_TAN, 0.13, [0, 0.1, 0], [1, 1, 0.95]);
  sph(rooJoeyG, ROO_TAN, 0.1, [0.1, 0.26, 0], [1, 1, 0.95]);
  cone(rooJoeyG, ROO_TAN, 0.035, 0.16, [0.08, 0.38, 0.05]);
  cone(rooJoeyG, ROO_TAN, 0.035, 0.16, [0.08, 0.38, -0.05]);
  sph(rooJoeyG, "#241d1a", 0.025, [0.18, 0.29, 0.06], [1, 1, 1], 0.25);
  sph(rooJoeyG, "#241d1a", 0.025, [0.18, 0.29, -0.06], [1, 1, 1], 0.25);
  sph(rooJoeyG, "#3a2a1c", 0.03, [0.22, 0.24, 0], [1, 0.8, 0.9], 0.5);

  // kaki belakang BESAR: paha + telapak panjang pipih
  [[0.18], [-0.18]].forEach(([z]) => {
    sph(rooBodyG, ROO_TAN, 0.26, [-0.05, -0.55, z], [1.3, 1.1, 0.7]);
    sph(rooBodyG, ROO_DARK, 0.16, [0.28, -0.78, z], [1.9, 0.55, 0.75], 0.7);
  });
  // lengan depan kecil
  [[0.14], [-0.14]].forEach(([z]) => {
    cyl(rooBodyG, ROO_TAN, 0.05, 0.06, 0.3, [0.3, -0.28, z], [0, 0, -0.5]);
    sph(rooBodyG, ROO_CREAM, 0.06, [0.38, -0.42, z], [1, 1, 1], 0.6);
  });

  // EKOR PANJANG penyeimbang: rantai bola meruncing ke tanah, pivot di pangkal
  const rooTailG = new THREE.Group();
  rooTailG.position.set(-0.32, -0.35, 0);
  rooBodyG.add(rooTailG);
  sph(rooTailG, ROO_TAN, 0.16, [-0.3, -0.28, 0], [1.4, 0.8, 0.8]);
  sph(rooTailG, ROO_TAN, 0.13, [-0.62, -0.42, 0], [1.4, 0.7, 0.7]);
  sph(rooTailG, ROO_DARK, 0.1, [-0.92, -0.5, 0], [1.4, 0.6, 0.6]);
  sph(rooTailG, ROO_DARK, 0.07, [-1.18, -0.52, 0], [1.4, 0.6, 0.6]);

  return { root: roo, refs: { rooBodyG, rooHeadG, rooJawG, rooEarL, rooEarR, rooTailG, rooJoeyG, rooEyeL: eyeL, rooEyeR: eyeR } };
}

// ---------------------------------------------------------------- Bara (beruang besar membulat)
function buildBear(): {
  root: THREE.Group;
  refs: Pick<LionRefs, "bearBodyG" | "bearHeadG" | "bearJawG" | "bearEarL" | "bearEarR" | "bearTailG" | "bearEyeL" | "bearEyeR">;
} {
  const bear = new THREE.Group();
  const bearBodyG = new THREE.Group();
  bearBodyG.position.set(0, 0.72, 0);
  bear.add(bearBodyG);

  // badan BESAR membulat, perut lebih terang
  sph(bearBodyG, BEAR_BROWN, 0.62, [0, 0, 0], [1.45, 1.1, 1.05]);
  sph(bearBodyG, BEAR_CREAM, 0.45, [0.25, -0.2, 0], [1.3, 0.85, 0.9]);
  sph(bearBodyG, BEAR_DARK, 0.4, [-0.55, 0.15, 0], [1.2, 0.9, 0.95]);

  // kepala + moncong lebar + hidung besar gelap
  const bearHeadG = new THREE.Group();
  bearHeadG.position.set(0.82, 0.38, 0);
  bearBodyG.add(bearHeadG);
  sph(bearHeadG, BEAR_BROWN, 0.4, [0, 0, 0], [1.05, 1, 0.95]);
  sph(bearHeadG, BEAR_CREAM, 0.24, [0.32, -0.12, 0], [1.35, 0.85, 0.9]);
  sph(bearHeadG, "#241a12", 0.1, [0.58, -0.05, 0], [1, 0.85, 0.9], 0.5);
  const { eyeL, eyeR } = makeEyes(bearHeadG, 0.22, 0.14, 0.24, 0.07);
  // rahang bawah (bicara)
  const bearJawG = new THREE.Group();
  bearJawG.position.set(0.34, -0.3, 0);
  bearHeadG.add(bearJawG);
  sph(bearJawG, BEAR_CREAM, 0.14, [0.06, -0.02, 0], [1.4, 0.5, 0.85]);

  // telinga bulat kecil, pivot (follow-through)
  const makeEar = (z: number) => {
    const g = new THREE.Group();
    g.position.set(-0.02, 0.34, z);
    bearHeadG.add(g);
    sph(g, BEAR_BROWN, 0.13, [0, 0, 0], [1, 1, 0.5]);
    sph(g, BEAR_DARK, 0.07, [0.03, 0, 0], [1, 1, 0.5], 0.6);
    return g;
  };
  const bearEarL = makeEar(0.28);
  const bearEarR = makeEar(-0.28);

  // kaki tebal + telapak besar + cakar kecil
  [[0.5, 0.22], [0.5, -0.22], [-0.5, 0.22], [-0.5, -0.22]].forEach(([x, z]) => {
    cyl(bearBodyG, BEAR_BROWN, 0.13, 0.15, 0.42, [x, -0.5, z]);
    sph(bearBodyG, BEAR_DARK, 0.15, [x, -0.7, z], [1.3, 0.55, 1.2], 0.7);
    sph(bearBodyG, "#e8dcc8", 0.04, [x + 0.14, -0.72, z - 0.06], [1, 0.7, 1], 0.5);
    sph(bearBodyG, "#e8dcc8", 0.04, [x + 0.14, -0.72, z + 0.06], [1, 0.7, 1], 0.5);
  });

  // ekor kecil membulat
  const bearTailG = new THREE.Group();
  bearTailG.position.set(-0.88, 0.1, 0);
  bearBodyG.add(bearTailG);
  sph(bearTailG, BEAR_DARK, 0.12, [0, 0, 0], [1, 1, 1]);

  return { root: bear, refs: { bearBodyG, bearHeadG, bearJawG, bearEarL, bearEarR, bearTailG, bearEyeL: eyeL, bearEyeR: eyeR } };
}

// ---------------------------------------------------------------- burung kecil (panik s2)
function buildBird(color: string): THREE.Group {
  const g = new THREE.Group();
  sph(g, color, 0.12, [0, 0, 0], [1.4, 0.9, 0.9]);
  sph(g, color, 0.09, [-0.14, 0.06, 0.14], [1.2, 0.5, 0.4], 0.6).castShadow = false;
  sph(g, color, 0.09, [-0.14, 0.06, -0.14], [1.2, 0.5, 0.4], 0.6).castShadow = false;
  cone(g, "#f08a1d", 0.03, 0.1, [0.2, 0, 0], [0, 0, -Math.PI / 2]);
  return g;
}

// ---------------------------------------------------------------- pohon akasia (tajuk datar)
function makeAcacia(scene: THREE.Object3D, x: number, z: number, s: number) {
  const g = new THREE.Group();
  g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
  cyl(g, "#7a5230", 0.18, 0.28, 2.2, [0, 1.1, 0]);
  cyl(g, "#7a5230", 0.1, 0.14, 1.2, [0.7, 2.2, 0.2], [0, 0, -0.7]);
  sph(g, "#4c8a3a", 1.5, [0, 2.9, 0], [1.6, 0.32, 1.2]);
  sph(g, "#5aa345", 1.1, [0.9, 2.7, 0.3], [1.4, 0.3, 1.1]);
  sph(g, "#3f7a32", 1.0, [-0.9, 2.75, -0.2], [1.4, 0.3, 1.1]);
  return g;
}

// ---------------------------------------------------------------- world
export function buildWorld(scene: THREE.Scene): LionRefs {
  const g = scene as unknown as THREE.Group;

  // padang savana: cakram rumput kering keemasan + bercak hijau/kering
  groundDisc(g, "#c9a55e");
  const patchCols = ["#b3924f", "#d4b96e", "#a8a05a"];
  [[-3, -3.5], [3, -4.5], [6, 1.5], [-1, 3.5], [8, -5.5], [-8, -3]].forEach(([x, z], i) => {
    const m = sph(g, patchCols[i % 3], 1.4, [x, 0.01, z], [1.7, 0.06, 1.2], 1);
    m.castShadow = false;
  });

  // ---- pohon akasia (jauh di belakang, di luar jalur kamera) + semak tepi
  makeAcacia(g, -9.5, -7.5, 1.2);
  makeAcacia(g, 1.5, -8.5, 1.4);
  makeAcacia(g, 12.5, -7.0, 1.1);
  makeAcacia(g, -13.5, -6.0, 1.0);
  const bushSpots: [number, number, number][] = [
    [-11.5, -4.5, 1.0], [1.5, -6.0, 1.2], [-12.5, 2.5, 0.9],
    [13.5, 1.5, 1.1], [-9.5, -5.5, 1.0], [12.0, -5.0, 1.1],
  ];
  bushSpots.forEach(([x, z, s]) => makeBush(g, x, z, s));
  // rumput kering + sedikit bunga (hindari koridor jalan tokoh z -1.5..1.5, x -7..9)
  const flowers = makeFlowers(g, 30, 77, -9, 11, -6, 4, (x, z) => z > -1.6 && z < 1.6 && x > -7 && x < 9);
  makeGrassTufts(g, 70, 91, -11, 12, -6, 4, "#b3924f", "#c9a55e");

  // batu-batu savana di tepi (jauh dari jalur kamera/tokoh)
  [[-10.5, -2.5], [-8.0, 3.2], [11.5, 3.0], [13.0, -2.0], [-12.0, -1.0], [4.5, -5.5]].forEach(([x, z]) => {
    const s = sph(g, "#a89a80", 0.5, [x, 0.05, z], [1.4, 0.4, 1.0], 0.9);
    s.castShadow = false;
  });

  // ---- GUA KERING (kanan, lokasi s5): bukit batu + mulut gua gelap
  const caveG = new THREE.Group();
  caveG.position.set(10.5, 0, -4.5);
  g.add(caveG);
  sph(caveG, ROCK_GREY, 2.2, [0, 1.0, 0], [1.5, 1.0, 1.1]);
  sph(caveG, ROCK_DARK, 1.6, [-1.8, 0.7, 0.3], [1.3, 0.8, 1.0]);
  sph(caveG, ROCK_GREY, 1.4, [1.6, 0.6, -0.3], [1.2, 0.75, 1.0]);
  sph(caveG, "#9a8a72", 1.2, [0.2, 2.2, -0.2], [1.3, 0.7, 1.0]);
  sph(caveG, ROCK_DARK, 0.9, [-1.2, 1.8, 0.5], [1.2, 0.7, 1.0]);
  sph(caveG, ROCK_GREY, 0.8, [1.4, 1.7, 0.4], [1.1, 0.7, 1.0]);
  // mulut gua: cakram gelap menghadap kamera (+z) + cincin batu di sekelilingnya
  // (cakram HARUS di depan permukaan bukit z -2,08 — pelajaran putaran 1:
  //  di z -2,55 mulut terkubur di dalam bukit dan tidak terlihat)
  const mouth = new THREE.Mesh(new THREE.CircleGeometry(1.25, 32),
    new THREE.MeshBasicMaterial({ color: "#171008" }));
  mouth.position.set(10.5, 1.05, -1.85);
  g.add(mouth);
  const mouthRing = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.22, 12, 32), smat(ROCK_DARK, 0.95));
  mouthRing.position.set(10.5, 1.05, -1.8);
  mouthRing.castShadow = true;
  g.add(mouthRing);
  sph(g, ROCK_GREY, 0.5, [9.2, 0.25, -1.9], [1.2, 0.7, 0.8]);
  sph(g, ROCK_GREY, 0.45, [11.8, 0.22, -1.9], [1.2, 0.65, 0.8]);
  // cahaya hangat di dalam gua (penutup hangat s5)
  const caveGlow = new THREE.Mesh(new THREE.SphereGeometry(0.55, 20, 14),
    new THREE.MeshBasicMaterial({ color: "#ffb84d" }));
  caveGlow.position.set(10.5, 1.0, -1.75);
  caveGlow.visible = false;
  g.add(caveGlow);

  // ---- BAYANGAN BESAR: gumpalan awan gelap + bayangannya di tanah (s1–s2)
  const shadowCloud = new THREE.Group();
  shadowCloud.position.set(-14, 9, -8);
  g.add(shadowCloud);
  const scm = smat("#3d4450", 1);
  [[0, 0, 0, 2.2], [2.4, -0.3, 0.4, 1.7], [-2.4, -0.2, -0.3, 1.8], [0.8, 0.7, -0.5, 1.4], [-0.9, 0.6, 0.5, 1.3]]
    .forEach(([cx, cy, cz, cr]) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(cr, 20, 14), scm);
      m.position.set(cx, cy, cz); m.scale.set(1.3, 0.6, 1); shadowCloud.add(m);
    });
  // bayangan di tanah: elips gelap tembus pandang yang melintasi padang
  const shadowG = new THREE.Group();
  g.add(shadowG);
  sphT(shadowG, "#1a1a2e", 3.2, 0.3, [0, 0.06, 0], [1.6, 0.08, 1.0]);

  // ---- awan badai (datang dari kanan di s3–s5) — gelap, terpisah dari awan putih
  const stormClouds = makeClouds(g, [
    [18, 8.5, -18, 1.9], [24, 7.8, -14, 1.5], [20, 9.2, -22, 1.6],
  ]);
  stormClouds.forEach((c) => c.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) ((o as THREE.Mesh).material as THREE.MeshStandardMaterial).color.set("#6b7683");
  }));

  // burung panik (terbang melintas di s2)
  const bird1 = buildBird("#4a3a30");
  bird1.position.set(-12, 5.5, -2);
  g.add(bird1);
  const bird2 = buildBird("#5a4636");
  bird2.position.set(-12, 6.2, -3);
  g.add(bird2);
  const bird3 = buildBird("#3a2e26");
  bird3.position.set(-12, 5.0, -1);
  g.add(bird3);

  // awan putih + matahari (meredup menjelang badai)
  const clouds = makeClouds(g, [
    [-10, 6.7, -16, 1.4], [5, 7.5, -19, 1.7], [14, 6.3, -14, 1.1], [-20, 7.2, -18, 1.5],
  ]);
  const sunMesh = new THREE.Mesh(new THREE.SphereGeometry(1.6, 24, 18),
    new THREE.MeshBasicMaterial({ color: "#ffd94d" }));
  sunMesh.position.set(-13.5, 7.9, -24);
  g.add(sunMesh);

  // ---- HUJAN DERAS (akhir s5): tirai hujan di depan gua
  const rainG = new THREE.Group();
  g.add(rainG);
  const rr = rng(41);
  const rainMat = new THREE.MeshBasicMaterial({ color: "#bcd8ee", transparent: true, opacity: 0.55 });
  for (let i = 0; i < 48; i++) {
    const x = 3.5 + rr() * 9.5;
    const z = -2.5 + rr() * 4.5;
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.95, 6), rainMat);
    m.position.set(x, 0.5 + rr() * 5.5, z);
    m.rotation.z = 0.12;
    m.userData.baseY = m.position.y;
    m.userData.phase = rr() * 3;
    rainG.add(m);
  }
  rainG.visible = false;

  // kilau hangat di depan gua (penutup s5)
  const sparkles = makeSparkles(g, [
    [10.5, 2.4, -2.2], [9.6, 2.0, -1.8], [11.4, 2.0, -1.8], [10.2, 2.9, -2.0],
    [11.0, 1.6, -1.5], [9.9, 2.5, -1.6], [11.2, 2.6, -2.1], [10.6, 1.5, -1.9],
  ], 0.9);

  const lion = buildLion();
  g.add(lion.root);
  lion.root.scale.setScalar(1.15);
  const roo = buildRoo();
  g.add(roo.root);
  const bear = buildBear();
  g.add(bear.root);
  bear.root.scale.setScalar(1.25);

  return {
    lion: lion.root, ...lion.refs,
    roo: roo.root, ...roo.refs,
    bear: bear.root, ...bear.refs,
    caveG, caveGlow, shadowG, shadowCloud, rainG, stormClouds,
    clouds, sparkles, sunMesh, flowers, bird1, bird2, bird3,
  };
}
