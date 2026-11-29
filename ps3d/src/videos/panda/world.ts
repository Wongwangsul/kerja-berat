import * as THREE from "three";
import {
  smat, sph, cone, cyl, rng,
  groundDisc, makeClouds, makeSun, makeSparkles, makeEyes,
  makeBush, makeGrassTufts,
} from "../../shared/kit";

export interface PandaRefs {
  panda: THREE.Group; pandaBodyG: THREE.Group; pandaHeadG: THREE.Group;
  pandaJawG: THREE.Group; pandaEarL: THREE.Group; pandaEarR: THREE.Group;
  pandaLegFL: THREE.Group; pandaLegFR: THREE.Group;
  pandaLegBL: THREE.Group; pandaLegBR: THREE.Group;
  pandaEyeL: THREE.Mesh; pandaEyeR: THREE.Mesh;
  bear: THREE.Group; bearBodyG: THREE.Group; bearHeadG: THREE.Group;
  bearJawG: THREE.Group; bearEarL: THREE.Group; bearEarR: THREE.Group;
  bearArmL: THREE.Group; bearArmR: THREE.Group;
  bearLegL: THREE.Group; bearLegR: THREE.Group;
  bearEyeL: THREE.Mesh; bearEyeR: THREE.Mesh;
  bamboo: THREE.Group[]; leafSway: THREE.Group[];
  pickStalkG: THREE.Group; biteBambooG: THREE.Group; hardPieceG: THREE.Group;
  sweetBambooG: THREE.Group; sweetPiecePandaG: THREE.Group; sweetPieceBearG: THREE.Group;
  clouds: THREE.Group[]; sparkles: THREE.Group;
}

const PANDA_WHITE = "#f7f5ef";
const PANDA_BLACK = "#232120";
const BEAR = "#7a5230";
const BEAR_DARK = "#5a3a20";
const BEAR_LIGHT = "#a9805a";
const BAMBOO = "#3f9e4d";
const BAMBOO_BRIGHT = "#57c465";
const BAMBOO_DARK = "#2e7d32";
const LEAF = "#49ac57";

// ---------------------------------------------------------------- panda
// (pola AnjingPanda yang terbukti: badan putih, tompel mata hitam,
// telinga hitam bulat, kaki hitam — panda langsung terbaca)
function buildPanda(): {
  root: THREE.Group;
  refs: Pick<PandaRefs, "pandaBodyG" | "pandaHeadG" | "pandaJawG" | "pandaEarL" | "pandaEarR"
    | "pandaLegFL" | "pandaLegFR" | "pandaLegBL" | "pandaLegBR"
    | "pandaEyeL" | "pandaEyeR">;
} {
  const panda = new THREE.Group();
  const pandaBodyG = new THREE.Group();
  pandaBodyG.position.set(0, 0.85, 0);
  panda.add(pandaBodyG);

  sph(pandaBodyG, PANDA_WHITE, 0.5, [0, 0, 0], [1.25, 1.0, 0.95]);
  sph(pandaBodyG, "#e3ded2", 0.36, [0.08, -0.2, 0], [1.2, 0.7, 0.85]);
  sph(pandaBodyG, PANDA_WHITE, 0.12, [-0.6, 0.08, 0]);

  const pandaHeadG = new THREE.Group();
  pandaHeadG.position.set(0.5, 0.35, 0);
  pandaBodyG.add(pandaHeadG);
  sph(pandaHeadG, PANDA_WHITE, 0.36, [0, 0, 0]);
  // tompel mata hitam khas panda (pipih, miring)
  sph(pandaHeadG, PANDA_BLACK, 0.13, [0.24, 0.07, 0.17], [1.15, 1.35, 0.45]);
  sph(pandaHeadG, PANDA_BLACK, 0.13, [0.24, 0.07, -0.17], [1.15, 1.35, 0.45]);
  sph(pandaHeadG, PANDA_WHITE, 0.16, [0.3, -0.1, 0], [1.2, 0.75, 0.9]);
  sph(pandaHeadG, PANDA_BLACK, 0.06, [0.42, -0.06, 0], [1, 0.8, 0.8], 0.4);
  const { eyeL, eyeR } = makeEyes(pandaHeadG, 0.3, 0.08, 0.17, 0.055);
  // rahang bawah (bicara / mengunyah)
  const pandaJawG = new THREE.Group();
  pandaJawG.position.set(0.26, -0.24, 0);
  pandaHeadG.add(pandaJawG);
  sph(pandaJawG, "#3a3633", 0.11, [0.05, -0.03, 0], [1.35, 0.5, 0.9]);

  const mkEar = (z: number) => {
    const g = new THREE.Group();
    g.position.set(-0.06, 0.3, z);
    pandaHeadG.add(g);
    sph(g, PANDA_BLACK, 0.13, [0, 0.05, z > 0 ? 0.04 : -0.04]);
    return g;
  };
  const pandaEarL = mkEar(0.24);
  const pandaEarR = mkEar(-0.24);

  // kaki hitam; kaki depan merangkap lengan (menunjuk pergelangan,
  // memetik bambu). Jempol palsu: tonjolan putih kecil di telapak depan
  // kiri — fakta pembuka giliran 0.
  const mkLeg = (x: number, z: number, front: boolean) => {
    const g = new THREE.Group();
    g.position.set(x, -0.32, z);
    pandaBodyG.add(g);
    cyl(g, PANDA_BLACK, 0.085, 0.075, 0.5, [0, -0.25, 0]);
    sph(g, PANDA_BLACK, 0.1, [0.02, -0.5, 0], [1.3, 0.6, 1.15]);
    if (front && z > 0) {
      sph(g, PANDA_WHITE, 0.045, [0.1, -0.46, 0.06], [1, 1, 1]);
    }
    return g;
  };
  const pandaLegFL = mkLeg(0.35, 0.3, true);
  const pandaLegFR = mkLeg(0.35, -0.3, true);
  const pandaLegBL = mkLeg(-0.36, 0.3, false);
  const pandaLegBR = mkLeg(-0.36, -0.3, false);

  return {
    root: panda,
    refs: {
      pandaBodyG, pandaHeadG, pandaJawG, pandaEarL, pandaEarR,
      pandaLegFL, pandaLegFR, pandaLegBL, pandaLegBR,
      pandaEyeL: eyeL, pandaEyeR: eyeR,
    },
  };
}

// ---------------------------------------------------------------- bear
// Beruang cokelat besar: badan jauh lebih besar dari panda, moncong lebar
// terang, telinga bundar kecil, kaki depan merangkap lengan.
function buildBear(): {
  root: THREE.Group;
  refs: Pick<PandaRefs, "bearBodyG" | "bearHeadG" | "bearJawG" | "bearEarL" | "bearEarR"
    | "bearArmL" | "bearArmR" | "bearLegL" | "bearLegR"
    | "bearEyeL" | "bearEyeR">;
} {
  const bear = new THREE.Group();
  const bearBodyG = new THREE.Group();
  bearBodyG.position.set(0, 1.15, 0);
  bear.add(bearBodyG);

  sph(bearBodyG, BEAR, 0.62, [0, 0, 0], [1.5, 1.0, 1.0]);
  sph(bearBodyG, BEAR_LIGHT, 0.45, [0.15, -0.25, 0], [1.35, 0.7, 0.9]);
  // punuk bahu khas beruang
  sph(bearBodyG, BEAR_DARK, 0.3, [0.35, 0.45, 0], [1.2, 0.7, 1.0]);
  sph(bearBodyG, BEAR_DARK, 0.1, [-0.9, 0.1, 0]);

  const bearHeadG = new THREE.Group();
  bearHeadG.position.set(0.8, 0.4, 0);
  bearBodyG.add(bearHeadG);
  sph(bearHeadG, BEAR, 0.42, [0, 0, 0]);
  // moncong lebar terang + hidung gelap besar
  sph(bearHeadG, BEAR_LIGHT, 0.22, [0.3, -0.1, 0], [1.35, 0.8, 0.95]);
  sph(bearHeadG, "#2b2018", 0.08, [0.52, -0.04, 0], [1, 0.85, 0.85], 0.4);
  const { eyeL, eyeR } = makeEyes(bearHeadG, 0.26, 0.14, 0.24, 0.075);
  // rahang bawah (bicara / mengunyah)
  const bearJawG = new THREE.Group();
  bearJawG.position.set(0.3, -0.28, 0);
  bearHeadG.add(bearJawG);
  sph(bearJawG, BEAR_DARK, 0.13, [0.05, -0.03, 0], [1.35, 0.5, 0.9]);

  // telinga bundar kecil, pivot di pangkal
  const mkEar = (z: number) => {
    const g = new THREE.Group();
    g.position.set(-0.1, 0.36, z);
    bearHeadG.add(g);
    sph(g, BEAR, 0.14, [0, 0.04, z > 0 ? 0.03 : -0.03]);
    sph(g, BEAR_LIGHT, 0.07, [0.02, 0.03, z > 0 ? 0.07 : -0.07]);
    return g;
  };
  const bearEarL = mkEar(0.26);
  const bearEarR = mkEar(-0.26);

  // lengan depan: tebal, merangkap isyarat tenang (giliran 3)
  const mkArm = (z: number) => {
    const g = new THREE.Group();
    g.position.set(0.5, -0.1, z);
    bearBodyG.add(g);
    cyl(g, BEAR, 0.13, 0.11, 0.7, [0, -0.35, 0]);
    sph(g, BEAR_DARK, 0.14, [0.02, -0.72, 0], [1.3, 0.6, 1.15]);
    return g;
  };
  const bearArmL = mkArm(0.42);
  const bearArmR = mkArm(-0.42);

  // kaki belakang: paha besar + telapak lebar menapak tanah
  const mkLeg = (z: number) => {
    const g = new THREE.Group();
    g.position.set(-0.45, -0.35, z);
    bearBodyG.add(g);
    sph(g, BEAR, 0.3, [0, -0.05, 0], [1.1, 1.2, 0.75]);
    cyl(g, BEAR, 0.12, 0.11, 0.4, [0.05, -0.32, 0]);
    sph(g, BEAR_DARK, 0.16, [0.14, -0.52, 0], [1.6, 0.4, 1.0]);
    return g;
  };
  const bearLegL = mkLeg(0.4);
  const bearLegR = mkLeg(-0.4);

  return {
    root: bear,
    refs: {
      bearBodyG, bearHeadG, bearJawG, bearEarL, bearEarR,
      bearArmL, bearArmR, bearLegL, bearLegR,
      bearEyeL: eyeL, bearEyeR: eyeR,
    },
  };
}

// ---------------------------------------------------------------- bamboo
function buildBamboo(
  g: THREE.Group, x: number, z: number, h: number, phase: number,
): THREE.Group {
  const bg = new THREE.Group();
  bg.position.set(x, 0, z);
  bg.userData.phase = phase;
  g.add(bg);
  const segs = Math.max(3, Math.round(h / 0.9));
  for (let i = 0; i < segs; i++) {
    cyl(bg, BAMBOO, 0.09, 0.1, 0.9, [0, 0.45 + i * 0.9, 0]);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.02, 8, 20), smat(BAMBOO_DARK));
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 0.9 + i * 0.9, 0);
    bg.add(ring);
  }
  // rimbun daun di puncak
  cone(bg, BAMBOO_BRIGHT, 0.35, 0.9, [0.25, h + 0.3, 0.1], [0, 0, -0.7]);
  cone(bg, BAMBOO, 0.3, 0.8, [-0.2, h + 0.25, -0.1], [0, 0, 0.8]);
  cone(bg, "#6cbf5a", 0.28, 0.7, [0, h + 0.35, 0.25], [0.7, 0, 0]);
  return bg;
}

// ---------------------------------------------------------------- world
export function buildWorld(scene: THREE.Scene): PandaRefs {
  const g = scene as unknown as THREE.Group;

  // lantai hutan bambu sore: hijau hangat + bukit lembut di kejauhan
  groundDisc(g, "#6aa84e");
  const hills: [number, number, number, string][] = [
    [-22, -24, 20, "#558f3d"], [8, -26, 24, "#5da843"], [30, -22, 18, "#6aa84e"],
  ];
  hills.forEach(([x, z, rad, c]) => {
    const h = sph(g, c, rad, [x, -rad * 0.84, z], [1, 0.5, 1], 1);
    h.castShadow = false;
  });

  // daun kering berserakan di tanah (tanpa menutupi jalur tokoh)
  const dr = rng(61);
  for (let i = 0; i < 26; i++) {
    const x = -6.5 + dr() * 13;
    const z = -3.5 + dr() * 7;
    if (Math.abs(z - 0.8) < 0.7 && x > -3.5 && x < 3.5) continue;
    const col = i % 3 === 0 ? "#c9a25e" : i % 3 === 1 ? "#b98d4e" : "#d9b078";
    const leaf = sph(g, col, 0.16, [x, 0.04, z], [1.5, 0.22, 1], 1);
    leaf.castShadow = false;
    leaf.rotation.y = dr() * Math.PI;
  }

  // ---- rumpun bambu: baris belakang menjulang + sisi + bingkai depan ----
  const bamboo: THREE.Group[] = [];
  const br = rng(21);
  const backRow: [number, number, number][] = [
    [-5.5, -4.5, 7.5], [-4.2, -5.2, 8.5], [-2.8, -4.2, 7.0], [-1.2, -5.5, 8.0],
    [0.4, -4.6, 7.2], [2.0, -5.0, 8.2], [3.6, -4.4, 7.4], [5.0, -5.4, 8.6],
    [6.2, -4.6, 7.0], [-6.8, -4.8, 7.8],
  ];
  backRow.forEach(([x, z, h]) => bamboo.push(buildBamboo(g, x, z, h, br() * Math.PI * 2)));
  // sisi kiri-kanan (lebih pendek, mengisi tepi bingkai)
  [[-6.4, -1.5, 5.5], [-6.0, 1.8, 5.0], [6.4, -1.8, 5.8], [6.2, 1.6, 5.2]].forEach(([x, z, h]) =>
    bamboo.push(buildBamboo(g, x, z, h, br() * Math.PI * 2)));
  // bingkai depan (z besar = dekat kamera, tipis, di ujung bingkai saja)
  bamboo.push(buildBamboo(g, -6.8, 3.4, 8.0, br() * Math.PI * 2));
  bamboo.push(buildBamboo(g, 6.9, 3.2, 8.4, br() * Math.PI * 2));

  // gugus daun bambu menggantung yang bergoyang (lingkungan hidup)
  const leafSway: THREE.Group[] = [];
  const lr = rng(71);
  const leafSpots: [number, number, number][] = [
    [-3.4, 4.6, -3.6], [1.8, 5.0, -3.8], [4.4, 4.2, -3.4],
    [-5.2, 3.8, -2.6], [5.6, 4.4, -2.8], [-1.6, 5.4, -4.4],
  ];
  leafSpots.forEach(([x, y, z]) => {
    const lg = new THREE.Group();
    lg.position.set(x, y, z);
    lg.userData.phase = lr() * Math.PI * 2;
    g.add(lg);
    cone(lg, LEAF, 0.3, 1.0, [0.2, 0, 0], [0, 0, -1.1]);
    cone(lg, BAMBOO_BRIGHT, 0.26, 0.9, [-0.2, -0.1, 0.1], [0, 0, 1.2]);
    cone(lg, BAMBOO, 0.24, 0.85, [0, -0.05, -0.2], [1.0, 0, 0]);
    leafSway.push(lg);
  });

  // semak + rumput
  makeBush(g, -5.8, -2.4, 1.1);
  makeBush(g, 5.9, -2.8, 1.0);
  makeBush(g, -6.2, 2.6, 0.9);
  makeGrassTufts(g, 45, 31, -7, 7.5, -3, -1.2);
  makeGrassTufts(g, 30, 33, -7, 7.5, 1.8, 4);
  makeGrassTufts(g, 20, 41, -6, 7, 2.4, 4.5);
  // rumpun depan dekat kamera (z 3.2–4.6) mengisi bawah bingkai vertikal
  makeGrassTufts(g, 30, 47, -6.5, 7, 3.2, 4.6);
  const dr2 = rng(67);
  for (let i = 0; i < 10; i++) {
    const x = -6 + dr2() * 12;
    const z = 2.8 + dr2() * 1.6;
    const leaf = sph(g, i % 2 ? "#c9a25e" : "#d9b078", 0.17, [x, 0.04, z], [1.5, 0.22, 1], 1);
    leaf.castShadow = false;
    leaf.rotation.y = dr2() * Math.PI;
  }

  // langit sore: awan + matahari hangat rendah di kanan
  const clouds = makeClouds(g, [
    [-11, 8.5, -16, 1.4], [10, 9.5, -20, 1.4], [15, 8.5, -16, 1.0], [-19, 8.5, -18, 1.3],
    [-11, 8.0, -14, 1.0], [6, 7.8, -14, 1.1],
  ]);
  makeSun(g, 13.5, 6.5, -22, 2.2, "#ffcf5e");

  // ---- properti cerita -----------------------------------------------------
  // batang muda yang dipetik panda (giliran 1–2): bersandar miring di
  // depan panda, jatuh sesudah digigit
  const pickStalkG = new THREE.Group();
  pickStalkG.position.set(0.1, 0, 1.5);
  pickStalkG.rotation.z = -0.45;
  g.add(pickStalkG);
  cyl(pickStalkG, BAMBOO_BRIGHT, 0.09, 0.1, 2.2, [0, 1.1, 0]);
  const pring = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.02, 8, 20), smat(BAMBOO_DARK));
  pring.rotation.x = Math.PI / 2; pring.position.set(0, 1.1, 0); pickStalkG.add(pring);
  cone(pickStalkG, LEAF, 0.28, 0.7, [0.2, 2.35, 0], [0, 0, -0.7]);
  cone(pickStalkG, BAMBOO_BRIGHT, 0.24, 0.6, [-0.18, 2.3, 0], [0, 0, 0.8]);

  // potongan bambu di mulut panda saat menggigit batang keras (giliran 2)
  // — ditempel ke kepala panda sesudah panda dibangun (lihat bawah)
  const biteBambooG = new THREE.Group();
  biteBambooG.position.set(0.55, -0.12, 0);
  biteBambooG.visible = false;
  cyl(biteBambooG, "#8a9a3a", 0.09, 0.09, 0.5, [0, 0, 0], [0, 0, Math.PI / 2 - 0.2]);
  // potongan keras yang terlepas dan jatuh ke tanah (giliran 2–3)
  const hardPieceG = new THREE.Group();
  hardPieceG.position.set(-0.6, 0.1, 1.9);
  hardPieceG.rotation.z = 1.2;
  hardPieceG.visible = false;
  g.add(hardPieceG);
  cyl(hardPieceG, "#8a9a3a", 0.09, 0.09, 0.55, [0, 0, 0], [0, 0, Math.PI / 2]);
  sph(hardPieceG, "#a8b45a", 0.09, [0.28, 0, 0], [1, 1, 1]);

  // batang manis yang dicium beruang lalu dipetik panda (giliran 5):
  // berdiri di antara keduanya, ujungnya dekat hidung beruang
  const sweetBambooG = new THREE.Group();
  sweetBambooG.position.set(0.9, 0, 1.3);
  sweetBambooG.rotation.z = -0.3;
  sweetBambooG.visible = false;
  g.add(sweetBambooG);
  cyl(sweetBambooG, BAMBOO_BRIGHT, 0.09, 0.1, 2.4, [0, 1.2, 0]);
  const sring = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.02, 8, 20), smat(BAMBOO_DARK));
  sring.rotation.x = Math.PI / 2; sring.position.set(0, 1.2, 0); sweetBambooG.add(sring);
  cone(sweetBambooG, LEAF, 0.3, 0.75, [0.2, 2.55, 0], [0, 0, -0.7]);
  cone(sweetBambooG, BAMBOO_BRIGHT, 0.26, 0.65, [-0.18, 2.5, 0], [0, 0, 0.8]);

  // potongan manis di mulut masing-masing saat mengunyah bersama (penutup)
  const mkSweetPiece = (parent: THREE.Group) => {
    const sg = new THREE.Group();
    sg.position.set(0.55, -0.12, 0);
    sg.visible = false;
    parent.add(sg);
    cyl(sg, BAMBOO_BRIGHT, 0.08, 0.08, 0.45, [0, 0, 0], [0, 0, Math.PI / 2 - 0.15]);
    return sg;
  };

  // kilau penutup di sekitar pasangan
  const sparkles = makeSparkles(g, [
    [-1.6, 2.6, 0.8], [-0.6, 2.2, 1.2], [0.8, 2.0, 1.4],
    [1.8, 1.8, 1.6], [0.2, 3.2, 0.6], [2.4, 1.4, 1.8],
  ], 1.1);

  const panda = buildPanda();
  panda.root.scale.setScalar(1.3);
  panda.root.position.set(-1.9, 0, 0.6);
  g.add(panda.root);

  const bear = buildBear();
  bear.root.scale.setScalar(1.5);
  bear.root.position.set(1.9, 0, 1.1);
  g.add(bear.root);

  const sweetPiecePandaG = mkSweetPiece(panda.refs.pandaHeadG);
  const sweetPieceBearG = mkSweetPiece(bear.refs.bearHeadG);
  panda.refs.pandaHeadG.add(biteBambooG);

  return {
    panda: panda.root, ...panda.refs,
    bear: bear.root, ...bear.refs,
    bamboo, leafSway,
    pickStalkG, biteBambooG, hardPieceG,
    sweetBambooG, sweetPiecePandaG, sweetPieceBearG,
    clouds, sparkles,
  };
}
