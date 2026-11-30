import * as THREE from "three";
import {
  smat, sph, sphT, cone, cyl, rng,
  groundDisc, makeClouds, makeSun, makeTree, makeBush,
  makeFlowers, makeGrassTufts, makeSparkles, makeEyes,
} from "../../shared/kit";

export interface MonyetRefs {
  monkey: THREE.Group; monBodyG: THREE.Group; monHeadG: THREE.Group;
  monJawG: THREE.Group; monArmL: THREE.Group; monArmR: THREE.Group;
  monLegBL: THREE.Group; monLegBR: THREE.Group; monTailG: THREE.Group;
  monEarL: THREE.Group; monEarR: THREE.Group;
  monEyeL: THREE.Mesh; monEyeR: THREE.Mesh;
  frog: THREE.Group; frogBodyG: THREE.Group; frogHeadG: THREE.Group;
  frogJawG: THREE.Group; frogLegFL: THREE.Group; frogLegFR: THREE.Group;
  frogLegBL: THREE.Group; frogLegBR: THREE.Group;
  frogEyeL: THREE.Mesh; frogEyeR: THREE.Mesh;
  treeG: THREE.Group; canopyG: THREE.Group;
  branch1G: THREE.Group; branch2G: THREE.Group; branch3G: THREE.Group;
  leaves: THREE.Group[]; slipG: THREE.Group;
  fruitG: THREE.Group; fruitOne: THREE.Mesh; fruitPick: THREE.Group;
  clouds: THREE.Group[]; sun: THREE.Mesh; bushes: THREE.Group[];
  flowers: THREE.Group[]; sparkles: THREE.Group; ground: THREE.Mesh;
}

const MON_BROWN = "#7a5230";
const MON_BROWN_DARK = "#5e3d22";
const MON_TAN = "#d9a05e";
const MON_CREAM = "#f0d0a0";
const TRUNK = "#8a5a36";
const TRUNK_DARK = "#6b4423";
const FROG_GREEN = "#43a047";
const FROG_DARK = "#2e7d32";
const FROG_LIGHT = "#a5d6a7";
const FROG_BELLY = "#dcefb8";
const FRUIT = "#ff7a3c";
const FRUIT_DARK = "#e85d3d";

export const BRANCH_Y1 = 2.6;
export const BRANCH_Y2 = 4.6;
export const BRANCH_Y3 = 6.6;

// ---------------------------------------------------------------- monyet
// (builder terbukti dari proyek singa — monyet cokelat berekor panjang)
function buildMonkey(): {
  root: THREE.Group;
  refs: Pick<MonyetRefs, "monBodyG" | "monHeadG" | "monJawG" | "monArmL"
    | "monArmR" | "monLegBL" | "monLegBR" | "monTailG" | "monEarL" | "monEarR"
    | "monEyeL" | "monEyeR">;
} {
  const monkey = new THREE.Group();
  const monBodyG = new THREE.Group();
  monBodyG.position.set(0, 0.62, 0);
  monkey.add(monBodyG);

  // badan cokelat membulat + perut krem
  sph(monBodyG, MON_BROWN, 0.42, [0, 0, 0], [1.15, 1.05, 0.95]);
  sph(monBodyG, MON_CREAM, 0.3, [0.14, -0.12, 0], [1.1, 0.8, 0.85]);

  // kepala
  const monHeadG = new THREE.Group();
  monHeadG.position.set(0.42, 0.38, 0);
  monBodyG.add(monHeadG);
  sph(monHeadG, MON_BROWN, 0.32, [0, 0, 0]);
  // jambul kecil di atas kepala
  sph(monHeadG, MON_BROWN_DARK, 0.1, [-0.08, 0.3, 0], [1, 0.7, 1]);
  // wajah krem membingkai mata + moncong
  sph(monHeadG, MON_CREAM, 0.2, [0.2, 0.04, 0], [1.1, 1.05, 0.9]);
  sph(monHeadG, MON_TAN, 0.13, [0.3, -0.1, 0], [1.25, 0.75, 0.9]);
  sph(monHeadG, "#5a3a22", 0.05, [0.42, -0.07, 0], [1, 0.8, 0.9], 0.5);
  const { eyeL, eyeR } = makeEyes(monHeadG, 0.26, 0.1, 0.17, 0.05);
  // rahang bawah (bicara)
  const monJawG = new THREE.Group();
  monJawG.position.set(0.24, -0.2, 0);
  monHeadG.add(monJawG);
  sph(monJawG, MON_BROWN_DARK, 0.1, [0.05, -0.03, 0], [1.3, 0.5, 0.9]);

  // telinga bundar, pivot di pangkal
  const mkEar = (z: number) => {
    const g = new THREE.Group();
    g.position.set(-0.08, 0.22, z);
    monHeadG.add(g);
    sph(g, MON_BROWN, 0.11, [0, 0.03, z > 0 ? 0.03 : -0.03]);
    sph(g, MON_TAN, 0.06, [0.02, 0.03, z > 0 ? 0.07 : -0.07], [0.6, 1, 1]);
    return g;
  };
  const monEarL = mkEar(0.26);
  const monEarR = mkEar(-0.26);

  // lengan panjang: pivot di bahu, bisa menunjuk / memegang dahan
  const mkArm = (z: number) => {
    const g = new THREE.Group();
    g.position.set(0.3, -0.18, z);
    monBodyG.add(g);
    cyl(g, MON_BROWN, 0.07, 0.06, 0.42, [0, -0.21, 0]);
    sph(g, MON_TAN, 0.08, [0.02, -0.44, 0], [1.2, 0.7, 1]);
    return g;
  };
  const monArmL = mkArm(0.28);
  const monArmR = mkArm(-0.28);

  // kaki belakang pendek
  const mkLeg = (z: number) => {
    const g = new THREE.Group();
    g.position.set(-0.22, -0.3, z);
    monBodyG.add(g);
    cyl(g, MON_BROWN_DARK, 0.07, 0.06, 0.3, [0, -0.15, 0]);
    sph(g, MON_TAN, 0.08, [0.03, -0.3, 0], [1.3, 0.6, 1]);
    return g;
  };
  const monLegBL = mkLeg(0.24);
  const monLegBR = mkLeg(-0.24);

  // ekor panjang melengkung ke atas, pivot di pangkal
  const monTailG = new THREE.Group();
  monTailG.position.set(-0.42, 0.1, 0);
  monBodyG.add(monTailG);
  cyl(monTailG, MON_BROWN, 0.05, 0.045, 0.55, [-0.22, 0.18, 0], [0, 0, 1.0]);
  cyl(monTailG, MON_BROWN, 0.045, 0.04, 0.4, [-0.48, 0.48, 0], [0, 0, 0.35]);
  sph(monTailG, MON_BROWN_DARK, 0.06, [-0.58, 0.66, 0]);

  return { root: monkey, refs: { monBodyG, monHeadG, monJawG, monArmL, monArmR, monLegBL, monLegBR, monTailG, monEarL, monEarR, monEyeL: eyeL, monEyeR: eyeR } };
}

// ---------------------------------------------------------------- katak
function buildFrog(): {
  root: THREE.Group;
  refs: Pick<MonyetRefs, "frogBodyG" | "frogHeadG" | "frogJawG" | "frogLegFL"
    | "frogLegFR" | "frogLegBL" | "frogLegBR" | "frogEyeL" | "frogEyeR">;
} {
  const frog = new THREE.Group();
  const frogBodyG = new THREE.Group();
  frogBodyG.position.set(0, 0.28, 0);
  frog.add(frogBodyG);

  // badan hijau membulat + perut muda
  sph(frogBodyG, FROG_GREEN, 0.34, [0, 0, 0], [1.25, 0.85, 0.95]);
  sph(frogBodyG, FROG_BELLY, 0.24, [0.08, -0.12, 0], [1.15, 0.7, 0.9]);

  // kepala
  const frogHeadG = new THREE.Group();
  frogHeadG.position.set(0.32, 0.24, 0);
  frogBodyG.add(frogHeadG);
  sph(frogHeadG, FROG_GREEN, 0.26, [0, 0, 0], [1.15, 0.9, 0.95]);
  // moncong lebar hijau muda
  sph(frogHeadG, FROG_LIGHT, 0.16, [0.2, -0.08, 0], [1.25, 0.6, 0.95]);
  // benjolan mata di atas kepala + mata manik
  sph(frogHeadG, FROG_GREEN, 0.11, [0.1, 0.22, 0.14]);
  sph(frogHeadG, FROG_GREEN, 0.11, [0.1, 0.22, -0.14]);
  const { eyeL, eyeR } = makeEyes(frogHeadG, 0.18, 0.3, 0.14, 0.055);
  // rahang bawah lebar (bicara)
  const frogJawG = new THREE.Group();
  frogJawG.position.set(0.16, -0.18, 0);
  frogHeadG.add(frogJawG);
  sph(frogJawG, FROG_DARK, 0.13, [0.04, -0.02, 0], [1.35, 0.45, 0.95]);

  // kaki depan ramping, pivot di bahu — menunjuk / menenangkan;
  // panjang disetel supaya telapak tepat menapak dahan (bukan tenggelam)
  const mkFrontLeg = (z: number) => {
    const g = new THREE.Group();
    g.position.set(0.26, -0.12, z);
    frogBodyG.add(g);
    cyl(g, FROG_DARK, 0.035, 0.03, 0.22, [0, -0.11, 0]);
    sph(g, FROG_GREEN, 0.05, [0.02, -0.23, 0], [1.3, 0.6, 1.2]);
    return g;
  };
  const frogLegFL = mkFrontLeg(0.2);
  const frogLegFR = mkFrontLeg(-0.2);

  // kaki belakang terlipat: paha besar + telapak pipih
  const mkBackLeg = (z: number) => {
    const g = new THREE.Group();
    g.position.set(-0.14, -0.1, z);
    frogBodyG.add(g);
    sph(g, FROG_DARK, 0.2, [0, 0, z > 0 ? 0.06 : -0.06], [1.15, 0.7, 0.55]);
    sph(g, FROG_GREEN, 0.07, [0.14, -0.16, 0], [1.4, 0.5, 1.1]);
    return g;
  };
  const frogLegBL = mkBackLeg(0.3);
  const frogLegBR = mkBackLeg(-0.3);

  return { root: frog, refs: { frogBodyG, frogHeadG, frogJawG, frogLegFL, frogLegFR, frogLegBL, frogLegBR, frogEyeL: eyeL, frogEyeR: eyeR } };
}

// ---------------------------------------------------------------- world
export function buildWorld(scene: THREE.Scene): MonyetRefs {
  const g = scene as unknown as THREE.Group;

  // tanah hijau + rumput + bunga + semak
  const ground = groundDisc(g, "#57a83e");
  makeGrassTufts(g, 26, 31, -7, 7, -3, 3);
  const flowers = makeFlowers(g, 14, 47, -6.5, 6.5, -2.5, 2.5);
  const bushes: THREE.Group[] = [];
  bushes.push(makeBush(g, -6.2, -2.4, 1.5, ["#2e7d32", "#359046"]));
  bushes.push(makeBush(g, 5.8, -2.6, 1.3, ["#359046", "#3f9e4d"]));
  bushes.push(makeBush(g, 6.4, 1.8, 1.2, ["#2e7d32", "#359046"]));

  // bukit jauh + pohon latar
  const hills: [number, number, number, string][] = [
    [-22, -26, 20, "#7da05c"], [8, -28, 24, "#6b9153"], [30, -24, 18, "#8aa866"],
  ];
  hills.forEach(([x, z, rad, c]) => {
    const h = sph(g, c, rad, [x, -rad * 0.86, z], [1, 0.5, 1], 1);
    h.castShadow = false;
  });
  makeTree(g, 7.5, -7.5, 1.5);
  makeTree(g, -9.5, -6.5, 1.3);

  // ---- pohon besar kiri: batang miring naik keluar bingkai atas
  const treeG = new THREE.Group();
  g.add(treeG);
  cyl(treeG, TRUNK, 0.5, 0.8, 9.5, [-3.6, 4.4, -0.6], [0, 0, 0.06]);
  sph(treeG, TRUNK_DARK, 0.9, [-3.7, 0.15, -0.6], [1.3, 0.5, 1.1], 1);
  // akar menonjol di pangkal
  cyl(treeG, TRUNK_DARK, 0.16, 0.3, 1.0, [-3.0, 0.3, -0.2], [0, 0, -0.7]);
  cyl(treeG, TRUNK_DARK, 0.16, 0.3, 1.0, [-4.1, 0.3, -0.9], [0, 0, 0.7]);

  // kanopi di puncak — dijaga TINGGI & ke kiri supaya tidak menutupi
  // tokoh saat kamera naik ke dahan 3 (pelajaran still QC 30 Nov:
  // bola kanopi rendah menelan seperempat bingkai atas)
  const canopyG = new THREE.Group();
  treeG.add(canopyG);
  sph(canopyG, "#3f9e4d", 1.6, [-4.6, 10.6, -0.6]);
  sph(canopyG, "#359046", 1.4, [-2.8, 10.0, -0.4]);
  sph(canopyG, "#49ac57", 1.4, [-5.4, 10.2, -0.9]);
  sph(canopyG, "#359046", 1.2, [-3.4, 11.4, -0.8]);
  sph(canopyG, "#57a83e", 1.1, [-5.0, 11.0, -0.4]);

  // ---- tiga dahan menjulur ke kanan dari batang (pivot di batang,
  //     supaya goyangan berputar dari pangkal seperti pipit)
  const leaves: THREE.Group[] = [];
  const mkBranch = (y: number, len: number, r: number): THREE.Group => {
    const bg = new THREE.Group();
    bg.position.set(-3.15, y, -0.4);
    g.add(bg);
    cyl(bg, TRUNK_DARK, r, r + 0.02, len, [len / 2, 0, 0], [0, 0, Math.PI / 2]);
    // ranting kecil di ujung
    cyl(bg, TRUNK, r * 0.55, r * 0.7, 1.1, [len - 0.4, 0.35, 0.15], [0, 0, Math.PI / 2 - 0.6]);
    return bg;
  };
  const branch1G = mkBranch(BRANCH_Y1, 4.0, 0.12);
  const branch2G = mkBranch(BRANCH_Y2, 4.4, 0.12);
  const branch3G = mkBranch(BRANCH_Y3, 3.8, 0.11);

  // gugus daun di tiap dahan (ikut bergoyang bersama dahan)
  const leafSpots: [THREE.Group, number, number, number, number][] = [
    [branch1G, 3.4, 0.4, 0.2, 1.0], [branch1G, 1.2, 0.45, -0.2, 1.1],
    [branch2G, 3.8, 0.4, 0.15, 1.0], [branch2G, 2.0, 0.48, -0.2, 1.2],
    [branch2G, 0.6, 0.35, 0.25, 0.9],
    [branch3G, 3.2, 0.4, 0.2, 1.0], [branch3G, 1.6, 0.45, -0.15, 1.1],
  ];
  leafSpots.forEach(([bg, x, y, z, s], i) => {
    const lg = new THREE.Group();
    lg.position.set(x, y, z);
    lg.scale.setScalar(s);
    bg.add(lg);
    sph(lg, i % 2 ? "#3f9e4d" : "#49ac57", 0.3, [0, 0, 0], [1.4, 0.55, 1]);
    sph(lg, "#57a83e", 0.2, [0.22, 0.08, 0.1], [1.3, 0.5, 0.9]);
    sph(lg, "#359046", 0.18, [-0.2, 0.05, -0.08], [1.3, 0.5, 0.9]);
    lg.userData.phase = i * 1.4;
    leaves.push(lg);
  });

  // ---- bercak licin di dahan 2 (tempat Monyet tergelincir): pita
  //     mengilap di atas dahan, hijau-kebiruan basah
  const slipG = new THREE.Group();
  slipG.position.set(2.2, 0.1, 0);
  branch2G.add(slipG);
  const slipMat = smat("#7fb3d5", 0.25);
  const slip = new THREE.Mesh(new THREE.SphereGeometry(0.55, 24, 16), slipMat);
  slip.position.set(0, 0, 0);
  slip.scale.set(1.4, 0.16, 0.9);
  slip.castShadow = false; slip.receiveShadow = true;
  slipG.add(slip);

  // ---- buah di ujung dahan tertinggi (gugus 3 buah + tangkai + daun)
  //     buah menggantung DI BAWAH dahan (tangkai menembus dahan)
  const fruitG = new THREE.Group();
  fruitG.position.set(0.35, BRANCH_Y3 - 0.12, -0.4);
  g.add(fruitG);
  cyl(fruitG, TRUNK_DARK, 0.03, 0.03, 0.35, [0, 0.28, 0]);
  sph(fruitG, FRUIT, 0.24, [-0.12, 0.02, 0.08]);
  const fruitOne = sph(fruitG, FRUIT_DARK, 0.21, [0.16, -0.06, -0.05]);
  sph(fruitG, "#ffa94d", 0.18, [0.02, -0.18, 0.12]);
  sph(fruitG, "#fff3c0", 0.05, [-0.2, 0.12, 0.2], [1, 1, 1], 0.2);
  sph(fruitG, "#3f9e4d", 0.16, [0.3, 0.32, 0], [1.6, 0.5, 1]);
  // buah yang dipetik di penutup: salinan satu buah, disembunyikan dulu
  const fruitPick = new THREE.Group();
  fruitPick.position.set(0, 0, 0);
  g.add(fruitPick);
  sph(fruitPick, FRUIT, 0.24, [0, 0, 0]);
  sph(fruitPick, "#fff3c0", 0.05, [-0.09, 0.1, 0.2], [1, 1, 1], 0.2);
  fruitPick.visible = false;

  // langit pagi: matahari kanan atas, awan tinggi — awan kanan dijauhkan
  // dari zona tokoh supaya wajah krem Monyet tidak tenggelam di putih awan
  const clouds = makeClouds(g, [
    [-10, 8.5, -15, 1.5], [8.5, 9.8, -18, 1.5], [14, 8.0, -13, 1.1], [-19, 9.0, -17, 1.4],
  ]);
  const sun = makeSun(g, 11, 9.5, -22, 1.8, "#ffd94d");

  // kilau penutup di sekitar buah + kedua tokoh
  const sparkles = makeSparkles(g, [
    [0.2, 7.4, 0.4], [-0.4, 7.0, 0.5], [0.6, 6.9, 0.3],
    [-1.0, 7.2, 0.4], [0.1, 6.5, 0.6], [-0.7, 6.7, 0.5],
  ], 1.6);

  const mon = buildMonkey();
  mon.root.scale.setScalar(0.9);
  g.add(mon.root);
  const frog = buildFrog();
  frog.root.scale.setScalar(0.95);
  g.add(frog.root);

  return {
    monkey: mon.root, ...mon.refs,
    frog: frog.root, ...frog.refs,
    treeG, canopyG,
    branch1G, branch2G, branch3G,
    leaves, slipG,
    fruitG, fruitOne, fruitPick,
    clouds, sun, bushes, flowers, sparkles, ground,
  };
}
