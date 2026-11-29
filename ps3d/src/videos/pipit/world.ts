import * as THREE from "three";
import {
  smatT, sph, sphT, cone, cyl, rng,
  groundDisc, makeClouds, makeSun, makeTree, makeBush,
  makeFlowers, makeGrassTufts, makeSparkles, makeEyes,
} from "../../shared/kit";

export interface PipitRefs {
  pipit: THREE.Group; pipBodyG: THREE.Group; pipHeadG: THREE.Group;
  pipBeakLowG: THREE.Group; pipWingL: THREE.Group; pipWingR: THREE.Group;
  pipTailG: THREE.Group; pipLegL: THREE.Group; pipLegR: THREE.Group;
  pipEyeL: THREE.Mesh; pipEyeR: THREE.Mesh;
  dragonfly: THREE.Group; dragBodyG: THREE.Group; dragHeadG: THREE.Group;
  dragWingFL: THREE.Group; dragWingFR: THREE.Group;
  dragWingBL: THREE.Group; dragWingBR: THREE.Group;
  dragLegL: THREE.Group; dragLegR: THREE.Group;
  dragEyeL: THREE.Mesh; dragEyeR: THREE.Mesh;
  branchG: THREE.Group; leaves: THREE.Group[];
  seedsBranch: THREE.Group; seedsFall: THREE.Group; seedsFallDrops: THREE.Mesh[];
  basketG: THREE.Group; basketSeeds: THREE.Group;
  clouds: THREE.Group[]; sun: THREE.Mesh; bushes: THREE.Group[];
  flowers: THREE.Group[]; sparkles: THREE.Group; ground: THREE.Mesh;
}

const BROWN = "#8a5a36";
const BROWN_DARK = "#6b4423";
const CREAM = "#e8d9b0";
const YELLOW_BEAK = "#f2b705";
const TEAL = "#1f9e8f";
const TEAL_DARK = "#147a6e";
const TEAL_LIGHT = "#4fc4b2";
const WING_GLASS = "#eaf7ff";
const SEED_GOLD = "#f2c14e";

// ---------------------------------------------------------------- pipit
function buildSparrow(): {
  root: THREE.Group;
  refs: Pick<PipitRefs, "pipBodyG" | "pipHeadG" | "pipBeakLowG" | "pipWingL"
    | "pipWingR" | "pipTailG" | "pipLegL" | "pipLegR" | "pipEyeL" | "pipEyeR">;
} {
  const sparrow = new THREE.Group();
  const pipBodyG = new THREE.Group();
  pipBodyG.position.set(0, 0, 0);
  sparrow.add(pipBodyG);

  // body: small brown ellipsoid + cream belly
  sph(pipBodyG, BROWN, 0.32, [0, 0, 0], [1.3, 0.85, 0.8]);
  sph(pipBodyG, CREAM, 0.24, [0.05, -0.1, 0], [1.2, 0.7, 0.75]);
  // dark cap on the back of the head-to-body join
  sph(pipBodyG, BROWN_DARK, 0.18, [-0.02, 0.22, 0], [1.1, 0.6, 0.9]);

  // head
  const pipHeadG = new THREE.Group();
  pipHeadG.position.set(0.38, 0.22, 0);
  pipBodyG.add(pipHeadG);
  sph(pipHeadG, BROWN, 0.22, [0, 0, 0]);
  sph(pipHeadG, BROWN_DARK, 0.18, [-0.02, 0.1, 0], [1, 0.6, 1]);
  const { eyeL, eyeR } = makeEyes(pipHeadG, 0.12, 0.08, 0.13, 0.045);
  // short pointed beak
  cone(pipHeadG, YELLOW_BEAK, 0.05, 0.28, [0.28, -0.02, 0], [0, 0, -Math.PI / 2]);
  const upper = pipHeadG.children[pipHeadG.children.length - 1] as THREE.Mesh;
  upper.scale.set(1, 1, 0.5);
  const pipBeakLowG = new THREE.Group();
  pipBeakLowG.position.set(0.1, -0.08, 0);
  pipHeadG.add(pipBeakLowG);
  cone(pipBeakLowG, "#e8a91c", 0.04, 0.22, [0.12, 0, 0], [0, 0, -Math.PI / 2]);
  const low = pipBeakLowG.children[pipBeakLowG.children.length - 1] as THREE.Mesh;
  low.scale.set(1, 1, 0.5);

  // wings: small folded brown, pivot at shoulder
  const mkWing = (z: number) => {
    const g = new THREE.Group();
    g.position.set(0, 0.12, z);
    pipBodyG.add(g);
    sph(g, BROWN_DARK, 0.3, [-0.05, 0, z > 0 ? 0.08 : -0.08], [1.4, 0.22, 0.45]);
    return g;
  };
  const pipWingL = mkWing(0.26);
  const pipWingR = mkWing(-0.26);

  // tail: dark fan at the back, pivots for follow-through
  const pipTailG = new THREE.Group();
  pipTailG.position.set(-0.4, 0.05, 0);
  pipBodyG.add(pipTailG);
  sph(pipTailG, BROWN_DARK, 0.18, [-0.1, 0, 0], [1.4, 0.25, 0.6]);

  // legs: tiny orange (visible when perched)
  const mkLeg = (z: number) => {
    const g = new THREE.Group();
    g.position.set(0.05, -0.28, z);
    pipBodyG.add(g);
    cyl(g, "#f08a1d", 0.025, 0.02, 0.18, [0, -0.09, 0]);
    sph(g, "#f08a1d", 0.04, [0.03, -0.18, 0], [1.4, 0.4, 1.2]);
    return g;
  };
  const pipLegL = mkLeg(0.1);
  const pipLegR = mkLeg(-0.1);

  return {
    root: sparrow,
    refs: {
      pipBodyG, pipHeadG, pipBeakLowG, pipWingL, pipWingR, pipTailG,
      pipLegL, pipLegR, pipEyeL: eyeL, pipEyeR: eyeR,
    },
  };
}

// ---------------------------------------------------------------- capung (dragonfly)
function buildDragonfly(): {
  root: THREE.Group;
  refs: Pick<PipitRefs, "dragBodyG" | "dragHeadG" | "dragWingFL" | "dragWingFR"
    | "dragWingBL" | "dragWingBR" | "dragLegL" | "dragLegR"
    | "dragEyeL" | "dragEyeR">;
} {
  const df = new THREE.Group();
  const dragBodyG = new THREE.Group();
  df.add(dragBodyG);

  // thorax: bright teal ball
  sph(dragBodyG, TEAL, 0.26, [0, 0, 0], [1.2, 1, 0.9]);
  sph(dragBodyG, TEAL_LIGHT, 0.18, [0.05, 0.08, 0], [1.1, 0.9, 0.85]);
  // abdomen: long slender tail stretching BACK (-x), tapered cylinder
  // + segment beads so it reads as one continuous column
  cyl(dragBodyG, TEAL_DARK, 0.08, 0.11, 1.25, [-0.82, 0.02, 0], [0, 0, Math.PI / 2]);
  const segX = [-0.35, -0.62, -0.89, -1.16, -1.4];
  segX.forEach((x, i) => {
    sph(dragBodyG, i % 2 ? TEAL : TEAL_DARK, 0.1, [x, 0.02, 0], [1.15, 0.85, 0.85]);
  });
  sph(dragBodyG, TEAL_DARK, 0.09, [-1.58, 0.02, 0], [1.3, 0.8, 0.8]);

  // head at the front (+x)
  const dragHeadG = new THREE.Group();
  dragHeadG.position.set(0.32, 0.08, 0);
  dragBodyG.add(dragHeadG);
  sph(dragHeadG, TEAL, 0.2, [0, 0, 0]);
  // big compound eyes: bright green balls + dark pupils + glint
  const eyeL = sph(dragHeadG, "#7ee081", 0.13, [0.1, 0.07, 0.13], [1, 1, 1], 0.25);
  const eyeR = sph(dragHeadG, "#7ee081", 0.13, [0.1, 0.07, -0.13], [1, 1, 1], 0.25);
  sph(dragHeadG, "#1c2b1a", 0.06, [0.2, 0.07, 0.14], [1, 1, 1], 0.25);
  sph(dragHeadG, "#1c2b1a", 0.06, [0.2, 0.07, -0.14], [1, 1, 1], 0.25);
  sph(dragHeadG, "#ffffff", 0.03, [0.24, 0.11, 0.15], [1, 1, 1], 0.2);
  sph(dragHeadG, "#ffffff", 0.03, [0.24, 0.11, -0.15], [1, 1, 1], 0.2);
  // tiny antennae
  cyl(dragHeadG, TEAL_DARK, 0.012, 0.012, 0.22, [0.22, 0.18, 0.06], [0, 0, -0.5]);
  cyl(dragHeadG, TEAL_DARK, 0.012, 0.012, 0.22, [0.22, 0.18, -0.06], [0, 0, -0.5]);

  // wings: 4 translucent glass wings, pivots at the thorax top;
  // long axis along z (sideways), flap = rotation.x
  const mkWing = (x: number, z: number) => {
    const g = new THREE.Group();
    g.position.set(x, 0.14, z);
    dragBodyG.add(g);
    sphT(g, WING_GLASS, 0.5, 0.38, [0, 0, z > 0 ? 0.55 : -0.55], [0.55, 0.07, 1.9]);
    // faint wing vein along the leading edge
    cyl(g, "#bfe3ea", 0.015, 0.015, 1.7, [0.08, 0, z > 0 ? 0.55 : -0.55], [Math.PI / 2, 0, 0]);
    return g;
  };
  const dragWingFL = mkWing(0.12, 0.1);
  const dragWingFR = mkWing(0.12, -0.1);
  const dragWingBL = mkWing(-0.18, 0.1);
  const dragWingBR = mkWing(-0.18, -0.1);

  // legs: thin dark, hang below the thorax; reach down to hold the branch
  const mkLeg = (z: number) => {
    const g = new THREE.Group();
    g.position.set(0.1, -0.2, z);
    dragBodyG.add(g);
    cyl(g, TEAL_DARK, 0.02, 0.015, 0.34, [0, -0.17, 0]);
    sph(g, TEAL_DARK, 0.035, [0.02, -0.34, 0], [1.4, 0.5, 1.2]);
    return g;
  };
  const dragLegL = mkLeg(0.12);
  const dragLegR = mkLeg(-0.12);

  return {
    root: df,
    refs: {
      dragBodyG, dragHeadG, dragWingFL, dragWingFR, dragWingBL, dragWingBR,
      dragLegL, dragLegR, dragEyeL: eyeL, dragEyeR: eyeR,
    },
  };
}

// ---------------------------------------------------------------- world
export function buildWorld(scene: THREE.Scene): PipitRefs {
  const g = scene as unknown as THREE.Group;

  // meadow ground (y = 0) — soft green, far below the branch
  const ground = groundDisc(g, "#57a83e");
  makeGrassTufts(g, 26, 31, -7, 7, -3, 3);
  const flowers = makeFlowers(g, 14, 47, -6.5, 6.5, -2.5, 2.5);
  const bushes: THREE.Group[] = [];
  bushes.push(makeBush(g, -5.6, -2.4, 1.5, ["#2e7d32", "#359046"]));
  bushes.push(makeBush(g, 5.8, -2.6, 1.3, ["#359046", "#3f9e4d"]));
  bushes.push(makeBush(g, -6.4, 1.8, 1.2, ["#2e7d32", "#359046"]));

  // distant hills + background trees on the horizon
  const hills: [number, number, number, string][] = [
    [-22, -26, 20, "#7da05c"], [8, -28, 24, "#6b9153"], [30, -24, 18, "#8aa866"],
  ];
  hills.forEach(([x, z, rad, c]) => {
    const h = sph(g, c, rad, [x, -rad * 0.86, z], [1, 0.5, 1], 1);
    h.castShadow = false;
  });
  makeTree(g, 8.5, -7.5, 1.4);
  makeTree(g, -9.5, -6.5, 1.2);

  // trunk rising from the lower LEFT, out of frame — the branch's tree
  const trunkG = new THREE.Group();
  g.add(trunkG);
  cyl(trunkG, BROWN_DARK, 0.55, 0.8, 5.5, [-5.6, 0.4, -1.2], [0, 0, 0.5]);

  // ---- the branch: horizontal across the frame at y = 2.6 (sways in story)
  const branchG = new THREE.Group();
  branchG.position.set(0, 2.6, 0);
  g.add(branchG);
  cyl(branchG, BROWN_DARK, 0.11, 0.13, 8.6, [0, 0, 0], [0, 0, Math.PI / 2]);
  cyl(branchG, BROWN, 0.07, 0.09, 2.2, [-3.6, -0.12, 0.2], [0, 0, Math.PI / 2 + 0.35]);
  // twigs + leaf clusters attached to the branch (sway WITH it)
  const leaves: THREE.Group[] = [];
  const leafSpots: [number, number, number, number][] = [
    [-3.9, 0.35, 0.15, 1.0], [-2.6, 0.42, -0.2, 1.2], [-1.1, 0.38, 0.25, 0.9],
    [0.9, 0.45, -0.15, 1.1], [2.4, 0.4, 0.2, 1.0], [3.8, 0.32, -0.1, 0.9],
    [-4.3, -0.1, 0.3, 0.8], [4.2, -0.05, -0.25, 0.8],
  ];
  leafSpots.forEach(([x, y, z, s], i) => {
    const lg = new THREE.Group();
    lg.position.set(x, y, z);
    lg.scale.setScalar(s);
    branchG.add(lg);
    sph(lg, i % 2 ? "#3f9e4d" : "#49ac57", 0.3, [0, 0, 0], [1.4, 0.55, 1]);
    sph(lg, "#57a83e", 0.2, [0.22, 0.08, 0.1], [1.3, 0.5, 0.9]);
    sph(lg, "#359046", 0.18, [-0.2, 0.05, -0.08], [1.3, 0.5, 0.9]);
    lg.userData.phase = i * 1.4;
    leaves.push(lg);
  });

  // ---- seeds scattered on the branch (collected during lines 0–2)
  const seedsBranch = new THREE.Group();
  branchG.add(seedsBranch);
  const sr = rng(61);
  const seedXs = [-3.2, -2.4, -1.9, -1.2, -0.5, 0.2, 0.9, 1.5, 2.1, 2.7];
  seedXs.forEach((x) => {
    sph(seedsBranch, SEED_GOLD, 0.09, [x, 0.15, (sr() - 0.5) * 0.16], [1, 0.7, 1], 0.3);
  });

  // ---- falling seeds (line 2): fall from the branch to the ground, stay
  // as scattered seeds until line 5, when they shrink into the basket
  const seedsFall = new THREE.Group();
  g.add(seedsFall);
  const seedsFallDrops: THREE.Mesh[] = [];
  const fr = rng(23);
  for (let i = 0; i < 9; i++) {
    const d = sph(seedsFall, SEED_GOLD, 0.08 + fr() * 0.04,
      [-2.2 + fr() * 4.4, 2.75, (fr() - 0.5) * 0.5], [1, 0.7, 1], 0.3);
    d.castShadow = false;
    d.userData.bx = d.position.x;
    d.userData.bz = d.position.z;
    d.userData.gx = d.position.x + (fr() - 0.5) * 1.6; // landing x
    d.userData.gz = 0.6 + fr() * 1.4;                    // landing z (foreground)
    d.userData.delay = fr() * 0.25;                      // staggered start
    d.userData.spin = fr() * Math.PI * 2;
    seedsFallDrops.push(d);
  }
  seedsFall.visible = false;

  // ---- basket at the right end of the branch (fills in line 5)
  // placed BEHIND the branch plane (z -0.35) so it never occludes Pipit
  const basketG = new THREE.Group();
  basketG.position.set(3.3, 2.6, -0.35);
  g.add(basketG);
  cyl(basketG, "#a9743f", 0.5, 0.38, 0.45, [0, 0.22, 0]);
  cyl(basketG, "#8a5a36", 0.53, 0.53, 0.08, [0, 0.46, 0]);
  const basketSeeds = new THREE.Group();
  basketSeeds.position.set(0, 0.48, 0);
  basketG.add(basketSeeds);
  const br = rng(77);
  for (let i = 0; i < 10; i++) {
    const a = br() * Math.PI * 2;
    const d = br() * 0.32;
    sph(basketSeeds, SEED_GOLD, 0.09 + br() * 0.03,
      [Math.cos(a) * d, 0.05 + br() * 0.12, Math.sin(a) * d], [1, 0.7, 1], 0.3);
  }
  basketSeeds.scale.setScalar(0.01);

  // morning sky: warm sun upper LEFT, soft clouds HIGH (y≈7–8)
  const clouds = makeClouds(g, [
    [-10, 7.5, -15, 1.5], [5, 8.0, -18, 1.8], [14, 7.0, -13, 1.1], [-19, 8.0, -17, 1.4],
  ]);
  const sun = makeSun(g, -13.5, 7.5, -22, 1.8, "#ffd94d");

  // sparkles: closing moment (line 5), around pipit + basket
  const sparkles = makeSparkles(g, [
    [2.2, 3.6, 0.5], [2.9, 4.0, 0.4], [3.4, 3.4, 0.6],
    [1.6, 3.9, 0.5], [2.6, 3.2, 0.7], [1.9, 3.3, 0.4],
  ], 1.2);

  const pip = buildSparrow();
  pip.root.scale.setScalar(1.15);
  g.add(pip.root);
  const drag = buildDragonfly();
  drag.root.scale.setScalar(0.85);
  g.add(drag.root);

  return {
    pipit: pip.root, ...pip.refs,
    dragonfly: drag.root, ...drag.refs,
    branchG, leaves,
    seedsBranch, seedsFall, seedsFallDrops,
    basketG, basketSeeds,
    clouds, sun, bushes, flowers, sparkles, ground,
  };
}
