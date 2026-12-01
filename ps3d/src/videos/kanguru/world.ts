import * as THREE from "three";
import {
  smat, sph, cone, cyl, rng,
  groundDisc, makeClouds, makeSun, makeTree, makeBush,
  makeFlowers, makeGrassTufts, makeSparkles, makeEyes,
} from "../../shared/kit";

export interface KanguruRefs {
  kangaroo: THREE.Group; rooBodyG: THREE.Group; rooHeadG: THREE.Group;
  rooJawG: THREE.Group; rooEarL: THREE.Group; rooEarR: THREE.Group;
  rooArmL: THREE.Group; rooArmR: THREE.Group;
  rooLegL: THREE.Group; rooLegR: THREE.Group; rooTailG: THREE.Group;
  rooEyeL: THREE.Mesh; rooEyeR: THREE.Mesh;
  joeyG: THREE.Group; joeyHeadG: THREE.Group;
  joeyEarL: THREE.Group; joeyEarR: THREE.Group;
  turtle: THREE.Group; turBodyG: THREE.Group; turHeadG: THREE.Group;
  turJawG: THREE.Group; turLegFL: THREE.Group; turLegFR: THREE.Group;
  turLegBL: THREE.Group; turLegBR: THREE.Group; turTailG: THREE.Group;
  turEyeL: THREE.Mesh; turEyeR: THREE.Mesh;
  freshGrassG: THREE.Group; grassBlades: THREE.Group[];
  clouds: THREE.Group[]; sun: THREE.Mesh; bushes: THREE.Group[];
  flowers: THREE.Group[]; sparkles: THREE.Group; ground: THREE.Mesh;
}

const ROO = "#c07a3e";
const ROO_DARK = "#8a5a2e";
const ROO_CREAM = "#f2ddba";
const TUR_GREEN = "#3f9e4d";
const TUR_GREEN_DARK = "#2e7d32";
const TUR_GREEN_LIGHT = "#57c465";
const TUR_BELLY = "#e8d98a";
const BROWN_DARK = "#6b4423";

// ---------------------------------------------------------------- kanguru
// (pola buildKangaroo di JerapahKanguru yang terbukti: telinga tinggi +
// kaki belakang panjang = kanguru terbaca; di sini ditambah JOEY kecil
// yang mengintip dari kantong — kepala + telinga mungil di atas bibir
// kantong, selalu terlihat kecuali saat terguncang ia sempat merunduk)
function buildKangaroo(): {
  root: THREE.Group;
  refs: Pick<KanguruRefs, "rooBodyG" | "rooHeadG" | "rooJawG"
    | "rooEarL" | "rooEarR" | "rooArmL" | "rooArmR"
    | "rooLegL" | "rooLegR" | "rooTailG" | "rooEyeL" | "rooEyeR"
    | "joeyG" | "joeyHeadG" | "joeyEarL" | "joeyEarR">;
} {
  const roo = new THREE.Group();
  const rooBodyG = new THREE.Group();
  rooBodyG.position.set(0, 0.95, 0);
  roo.add(rooBodyG);

  // body: upright reddish-brown ellipsoid + cream belly + pouch
  sph(rooBodyG, ROO, 0.55, [0, 0, 0], [0.85, 1.25, 0.75]);
  sph(rooBodyG, ROO_CREAM, 0.4, [0.18, -0.12, 0], [0.8, 1.1, 0.7]);
  // pouch: soft cream pocket on the belly front
  sph(rooBodyG, "#e8c99a", 0.22, [0.3, -0.38, 0], [0.9, 0.55, 0.7]);
  // pouch rim: darker crescent so the opening reads
  sph(rooBodyG, "#d9b078", 0.16, [0.34, -0.28, 0], [0.7, 0.35, 0.7], 0.85);

  // head: rounded, at the top-front of the body
  const rooHeadG = new THREE.Group();
  rooHeadG.position.set(0.32, 0.78, 0);
  rooBodyG.add(rooHeadG);
  sph(rooHeadG, ROO, 0.32, [0, 0, 0], [1.2, 1, 0.9]);
  sph(rooHeadG, ROO_CREAM, 0.18, [0.26, -0.1, 0], [1.1, 0.75, 0.85]);
  sph(rooHeadG, "#4a3524", 0.05, [0.48, -0.04, 0], [1, 0.8, 0.8], 0.5);
  const { eyeL, eyeR } = makeEyes(rooHeadG, 0.16, 0.1, 0.17, 0.05);
  // lower jaw (speaking)
  const rooJawG = new THREE.Group();
  rooJawG.position.set(0.22, -0.2, 0);
  rooHeadG.add(rooJawG);
  sph(rooJawG, "#a86a34", 0.1, [0.04, -0.02, 0], [1.3, 0.5, 0.9]);

  // ears: tall, upright, flattened — ciri kanguru yang paling terbaca
  const mkEar = (z: number) => {
    const g = new THREE.Group();
    g.position.set(-0.08, 0.28, z);
    rooHeadG.add(g);
    cone(g, ROO, 0.1, 0.62, [0, 0.28, 0]);
    const inner = cone(g, "#e8b48a", 0.05, 0.36, [0.02, 0.26, 0]);
    inner.scale.set(1, 1, 0.4);
    const outer = g.children[0] as THREE.Mesh;
    outer.scale.set(1, 1, 0.45);
    g.rotation.x = z > 0 ? -0.1 : 0.1;
    return g;
  };
  const rooEarL = mkEar(0.18);
  const rooEarR = mkEar(-0.18);

  // arms: small, tucked at the chest, pivot at the shoulder
  const mkArm = (z: number) => {
    const g = new THREE.Group();
    g.position.set(0.32, 0.2, z);
    rooBodyG.add(g);
    cyl(g, ROO, 0.05, 0.045, 0.34, [0.05, -0.14, 0], [0, 0, -0.5]);
    sph(g, ROO_DARK, 0.07, [0.14, -0.3, 0], [1.2, 0.8, 1]);
    return g;
  };
  const rooArmL = mkArm(0.3);
  const rooArmR = mkArm(-0.3);

  // hind legs: big thighs + LONG flat hind feet — ciri kanguru kedua.
  // Kaki HARUS menapak di tanah: pinggul y 0.45, telapak di y ≈ 0.03.
  const mkLeg = (z: number) => {
    const g = new THREE.Group();
    g.position.set(-0.05, -0.5, z);
    rooBodyG.add(g);
    sph(g, ROO, 0.26, [0, -0.05, 0], [1.15, 1.25, 0.7]);
    cyl(g, ROO, 0.09, 0.08, 0.35, [0.08, -0.28, 0], [0, 0, -0.3]);
    // long hind foot pointing forward (+x), flat on the ground
    sph(g, ROO_DARK, 0.14, [0.32, -0.42, 0], [2.1, 0.35, 0.85]);
    return g;
  };
  const rooLegL = mkLeg(0.26);
  const rooLegR = mkLeg(-0.26);

  // tail: long, thick at the base, tapering, trailing on the ground behind.
  const rooTailG = new THREE.Group();
  rooTailG.position.set(-0.42, -0.3, 0);
  rooBodyG.add(rooTailG);
  cyl(rooTailG, ROO, 0.12, 0.05, 1.15, [-0.5, -0.25, 0], [0, 0, 2.0]);
  sph(rooTailG, ROO_DARK, 0.07, [-1.02, -0.48, 0], [1, 1, 1]);

  // ---- joey: bayi kanguru mungil mengintip dari kantong ----
  // kepala kecil + telinga mungil di atas bibir kantong (y ≈ -0.2),
  // badan mungilnya tersembunyi di dalam kantong
  const joeyG = new THREE.Group();
  joeyG.position.set(0.46, -0.14, 0);
  rooBodyG.add(joeyG);
  const joeyHeadG = new THREE.Group();
  joeyG.add(joeyHeadG);
  sph(joeyHeadG, "#d89a5e", 0.14, [0, 0.06, 0], [1.1, 1, 0.9]);
  sph(joeyHeadG, ROO_CREAM, 0.08, [0.1, -0.02, 0], [1.1, 0.7, 0.85]);
  sph(joeyHeadG, "#4a3524", 0.022, [0.17, 0.03, 0], [1, 0.8, 0.8], 0.5);
  // mata joey: dua manik kecil di depan kepala
  sph(joeyHeadG, "#241d1a", 0.028, [0.08, 0.09, 0.07], [1, 1, 1], 0.25);
  sph(joeyHeadG, "#241d1a", 0.028, [0.08, 0.09, -0.07], [1, 1, 1], 0.25);
  sph(joeyHeadG, "#ffffff", 0.01, [0.085, 0.105, 0.075], [1, 1, 1], 0.2);
  sph(joeyHeadG, "#ffffff", 0.01, [0.085, 0.105, -0.065], [1, 1, 1], 0.2);
  const mkJoeyEar = (z: number) => {
    const g = new THREE.Group();
    g.position.set(-0.03, 0.16, z);
    joeyHeadG.add(g);
    cone(g, "#d89a5e", 0.045, 0.22, [0, 0.09, 0], [0, 0, 0.1]);
    const outer = g.children[0] as THREE.Mesh;
    outer.scale.set(1, 1, 0.45);
    cone(g, "#e8b48a", 0.022, 0.12, [0.01, 0.08, 0], [0, 0, 0.1]);
    const inner = g.children[1] as THREE.Mesh;
    inner.scale.set(1, 1, 0.4);
    return g;
  };
  const joeyEarL = mkJoeyEar(0.07);
  const joeyEarR = mkJoeyEar(-0.07);

  return {
    root: roo,
    refs: {
      rooBodyG, rooHeadG, rooJawG, rooEarL, rooEarR,
      rooArmL, rooArmR, rooLegL, rooLegR, rooTailG,
      rooEyeL: eyeL, rooEyeR: eyeR,
      joeyG, joeyHeadG, joeyEarL, joeyEarR,
    },
  };
}

// ---------------------------------------------------------------- kura-kura
// Kura-kura hijau: tempurung kubah besar + kepala menjulur ke depan (+x),
// empat kaki pendek untuk langkah pelan, ekor mungil. Menghadap +x pada ry=0.
function buildTurtle(): {
  root: THREE.Group;
  refs: Pick<KanguruRefs, "turBodyG" | "turHeadG" | "turJawG"
    | "turLegFL" | "turLegFR" | "turLegBL" | "turLegBR"
    | "turTailG" | "turEyeL" | "turEyeR">;
} {
  const tur = new THREE.Group();
  const turBodyG = new THREE.Group();
  turBodyG.position.set(0, 0.42, 0);
  tur.add(turBodyG);

  // shell: big green dome, flattened; lighter top patch + darker rim
  sph(turBodyG, TUR_GREEN, 0.55, [0, 0.12, 0], [1.3, 0.72, 1.05]);
  sph(turBodyG, TUR_GREEN_LIGHT, 0.38, [0.05, 0.32, 0], [1.25, 0.55, 1.0], 0.85);
  sph(turBodyG, TUR_GREEN_DARK, 0.5, [-0.05, -0.08, 0], [1.32, 0.6, 1.06]);
  // shell plates: 5 small lighter bumps on the dome so the shell reads
  [[0.35, 0.42, 0.28], [0.35, 0.42, -0.28], [-0.1, 0.46, 0], [-0.45, 0.36, 0.25], [-0.45, 0.36, -0.25]]
    .forEach(([x, y, z]) => {
      sph(turBodyG, TUR_GREEN_LIGHT, 0.13, [x, y, z], [1.2, 0.5, 1.2], 0.7);
    });
  // belly (plastron): cream, peeking under the shell front
  sph(turBodyG, TUR_BELLY, 0.4, [0.1, -0.18, 0], [1.25, 0.5, 0.9]);

  // head: neck + rounded head at the front (+x), eyes on top
  const turHeadG = new THREE.Group();
  turHeadG.position.set(0.78, 0.1, 0);
  turBodyG.add(turHeadG);
  cyl(turHeadG, TUR_GREEN, 0.13, 0.16, 0.42, [-0.05, 0, 0], [0, 0, Math.PI / 2]);
  sph(turHeadG, TUR_GREEN, 0.2, [0.14, 0.04, 0], [1.15, 1, 0.95]);
  sph(turHeadG, TUR_GREEN_LIGHT, 0.1, [0.28, -0.03, 0], [1.2, 0.7, 0.9]);
  const { eyeL, eyeR } = makeEyes(turHeadG, 0.16, 0.12, 0.12, 0.055);
  // lower jaw (speaking)
  const turJawG = new THREE.Group();
  turJawG.position.set(0.14, -0.1, 0);
  turHeadG.add(turJawG);
  sph(turJawG, "#2e7d32", 0.08, [0.05, -0.02, 0], [1.4, 0.45, 0.9]);

  // legs: short sturdy columns, pivot at the top (walk = rotation.z)
  const mkLeg = (x: number, z: number) => {
    const g = new THREE.Group();
    g.position.set(x, -0.28, z);
    turBodyG.add(g);
    cyl(g, TUR_GREEN_DARK, 0.09, 0.11, 0.22, [0, -0.08, 0]);
    sph(g, TUR_GREEN_DARK, 0.11, [0.03, -0.2, 0], [1.4, 0.45, 1]);
    return g;
  };
  const turLegFL = mkLeg(0.42, 0.42);
  const turLegFR = mkLeg(0.42, -0.42);
  const turLegBL = mkLeg(-0.45, 0.42);
  const turLegBR = mkLeg(-0.45, -0.42);

  // tail: tiny cone at the back
  const turTailG = new THREE.Group();
  turTailG.position.set(-0.68, -0.02, 0);
  turBodyG.add(turTailG);
  cone(turTailG, TUR_GREEN_DARK, 0.06, 0.25, [-0.1, 0, 0], [0, 0, Math.PI / 2 + 0.2]);

  return {
    root: tur,
    refs: {
      turBodyG, turHeadG, turJawG,
      turLegFL, turLegFR, turLegBL, turLegBR, turTailG,
      turEyeL: eyeL, turEyeR: eyeR,
    },
  };
}

// ---------------------------------------------------------------- world
export function buildWorld(scene: THREE.Scene): KanguruRefs {
  const g = scene as unknown as THREE.Group;

  // meadow ground (y = 0), fresh morning green
  const ground = groundDisc(g, "#5aa843");
  makeGrassTufts(g, 30, 31, -7, 8, -3, 3);
  const flowers = makeFlowers(g, 18, 47, -6.5, 7.5, -2.5, 2.5,
    (x, z) => (x > 5.2 && x < 7.6 && Math.abs(z - 0.2) < 1.6));
  const bushes: THREE.Group[] = [];
  bushes.push(makeBush(g, -6.2, -2.4, 1.5, ["#2e7d32", "#359046"]));
  bushes.push(makeBush(g, -6.8, 1.8, 1.2, ["#2e7d32", "#359046"]));
  bushes.push(makeBush(g, 8.4, -2.6, 1.3, ["#359046", "#3f9e4d"]));

  // distant hills + background trees on the horizon
  const hills: [number, number, number, string][] = [
    [-22, -26, 20, "#7da05c"], [8, -28, 24, "#6b9153"], [30, -24, 18, "#8aa866"],
  ];
  hills.forEach(([x, z, rad, c]) => {
    const h = sph(g, c, rad, [x, -rad * 0.86, z], [1, 0.5, 1], 1);
    h.castShadow = false;
  });
  makeTree(g, -9.5, -6.5, 1.2);
  makeTree(g, 9.5, -7.5, 1.3);
  makeTree(g, -4.5, -8.0, 1.0);

  // ---- rumput segar: tujuan di kejauhan kanan (x ≈ 6.4, z 0.2) ----
  // gundukan hijau cerah + helai rumput tinggi yang bergoyang + bunga
  const freshGrassG = new THREE.Group();
  freshGrassG.position.set(6.4, 0, 0.2);
  g.add(freshGrassG);
  sph(freshGrassG, "#63b84a", 1.1, [0, 0.1, 0], [1.5, 0.28, 1.1]);
  sph(freshGrassG, "#57c465", 0.8, [0.5, 0.16, 0.2], [1.4, 0.3, 1.0]);
  sph(freshGrassG, "#4aa83e", 0.7, [-0.6, 0.12, -0.2], [1.4, 0.28, 1.0]);
  const grassBlades: THREE.Group[] = [];
  const gr = rng(77);
  for (let i = 0; i < 14; i++) {
    const a = gr() * Math.PI * 2;
    const rr = 0.3 + gr() * 1.1;
    const bg = new THREE.Group();
    bg.position.set(Math.cos(a) * rr, 0.25, Math.sin(a) * rr * 0.7);
    freshGrassG.add(bg);
    cone(bg, i % 2 ? "#57c465" : "#63b84a", 0.07, 0.55 + gr() * 0.35,
      [0, 0.28, 0], [0, 0, (gr() - 0.5) * 0.5]);
    bg.userData.phase = i * 1.1;
    grassBlades.push(bg);
  }
  // bunga liar kecil di sekitar rumput segar
  const fg = rng(91);
  for (let i = 0; i < 6; i++) {
    const a = fg() * Math.PI * 2;
    const rr = 1.2 + fg() * 0.5;
    const x = Math.cos(a) * rr, z = Math.sin(a) * rr * 0.7;
    cyl(freshGrassG, "#3f9e4d", 0.02, 0.03, 0.3, [x, 0.15, z]);
    sph(freshGrassG, ["#e86a8a", "#f2c14e", "#ffffff"][i % 3], 0.09,
      [x, 0.33, z], [1, 0.8, 1], 0.6);
  }

  // morning sky: warm sun upper LEFT, soft clouds HIGH (y≈7–8)
  const clouds = makeClouds(g, [
    [-10, 7.5, -15, 1.5], [5, 8.0, -18, 1.8], [14, 7.0, -13, 1.1], [-19, 8.0, -17, 1.4],
  ]);
  const sun = makeSun(g, -13.5, 7.5, -22, 1.8, "#ffd94d");

  // sparkles: closing moment (line 5), around the fresh grass + both animals
  const sparkles = makeSparkles(g, [
    [5.4, 1.4, 0.6], [6.4, 1.6, 0.4], [7.2, 1.3, 0.5],
    [5.8, 1.1, 0.8], [6.8, 1.2, 0.7], [4.9, 1.0, 0.4],
  ], 1.0);

  const roo = buildKangaroo();
  roo.root.scale.setScalar(1.3);
  g.add(roo.root);
  const tur = buildTurtle();
  tur.root.scale.setScalar(1.0);
  g.add(tur.root);

  return {
    kangaroo: roo.root, ...roo.refs,
    turtle: tur.root, ...tur.refs,
    freshGrassG, grassBlades,
    clouds, sun, bushes, flowers, sparkles, ground,
  };
}
