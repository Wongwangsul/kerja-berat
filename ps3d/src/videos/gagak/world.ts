import * as THREE from "three";
import {
  smat, smatT, sph, sphT, cone, cyl, rng,
  groundDisc, makeClouds, makeSun, makeTree, makeBush,
  makeFlowers, makeGrassTufts, makeSparkles, makeEyes,
} from "../../shared/kit";

export interface GagakRefs {
  crow: THREE.Group; crowBodyG: THREE.Group; crowHeadG: THREE.Group;
  crowBeakLowG: THREE.Group; crowWingL: THREE.Group; crowWingR: THREE.Group;
  crowTailG: THREE.Group; crowFootL: THREE.Group; crowFootR: THREE.Group;
  crowEyeL: THREE.Mesh; crowEyeR: THREE.Mesh;
  butterfly: THREE.Group; buttBodyG: THREE.Group; buttHeadG: THREE.Group;
  buttWingUL: THREE.Group; buttWingUR: THREE.Group;
  buttWingLL: THREE.Group; buttWingLR: THREE.Group;
  buttEyeL: THREE.Mesh; buttEyeR: THREE.Mesh;
  buttonG: THREE.Group; buttonGlint: THREE.Mesh;
  nestG: THREE.Group; treeG: THREE.Group; treeLeaves: THREE.Group[];
  thornBush: THREE.Group; thorns: THREE.Group[];
  branchG: THREE.Group; leaves: THREE.Group[];
  clouds: THREE.Group[]; sun: THREE.Mesh; bushes: THREE.Group[];
  flowers: THREE.Group[]; sparkles: THREE.Group; ground: THREE.Mesh;
}

const CROW_BLACK = "#1c1e24";
const CROW_SHEEN = "#2e3440";
const BROWN = "#8a5a36";
const BROWN_DARK = "#6b4423";
const GOLD = "#f2c14e";
const GOLD_DARK = "#d9a521";
const BUTT_ORANGE = "#ff8a3d";
const BUTT_PINK = "#ff5c8a";
const BUTT_PURPLE = "#b388e6";
const BUTT_BODY = "#5b3a8c";

// ---------------------------------------------------------------- gagak
// (pola yang sama dengan buildCrow di pelikan — gagak hitam mengilap,
// paruh kuat, ekor panjang; dipakai ulang karena ini tokoh yang sama)
function buildCrow(): {
  root: THREE.Group;
  refs: Pick<GagakRefs, "crowBodyG" | "crowHeadG" | "crowBeakLowG"
    | "crowWingL" | "crowWingR" | "crowTailG" | "crowFootL" | "crowFootR"
    | "crowEyeL" | "crowEyeR">;
} {
  const crow = new THREE.Group();
  const crowBodyG = new THREE.Group();
  crowBodyG.position.set(0, 0.55, 0);
  crow.add(crowBodyG);

  // body: black ellipsoid + blue-black sheen on the chest
  sph(crowBodyG, CROW_BLACK, 0.5, [0, 0, 0], [1, 1.1, 0.85]);
  sph(crowBodyG, CROW_SHEEN, 0.35, [0.2, -0.05, 0], [0.9, 1, 0.8]);

  // head: big black ball; long pointed beak
  const crowHeadG = new THREE.Group();
  crowHeadG.position.set(0.26, 0.6, 0);
  crowBodyG.add(crowHeadG);
  sph(crowHeadG, CROW_BLACK, 0.38, [0, 0, 0]);
  sph(crowHeadG, CROW_SHEEN, 0.22, [-0.12, 0.16, 0], [1, 0.8, 0.9]);
  const { eyeL, eyeR } = makeEyes(crowHeadG, 0.16, 0.09, 0.18, 0.055);
  cone(crowHeadG, "#333947", 0.08, 0.45, [0.42, -0.02, 0], [0, 0, -Math.PI / 2]);
  const upper = crowHeadG.children[crowHeadG.children.length - 1] as THREE.Mesh;
  upper.scale.set(1, 1, 0.55);
  // lower beak (pivot at the beak base, rotates down to speak/caw)
  const crowBeakLowG = new THREE.Group();
  crowBeakLowG.position.set(0.16, -0.08, 0);
  crowHeadG.add(crowBeakLowG);
  cone(crowBeakLowG, "#333947", 0.05, 0.26, [0.12, 0, 0], [0, 0, -Math.PI / 2]);
  const low = crowBeakLowG.children[crowBeakLowG.children.length - 1] as THREE.Mesh;
  low.scale.set(1, 1, 0.5);

  // wings: flat black ellipsoids, pivot at the shoulder (flap while flying)
  // kept compact + a sheen patch so the wing reads separate from the body
  const mkWing = (z: number) => {
    const g = new THREE.Group();
    g.position.set(0, 0.15, z);
    crowBodyG.add(g);
    sph(g, CROW_BLACK, 0.32, [-0.02, -0.12, z > 0 ? 0.06 : -0.06], [1.05, 1.15, 0.2]);
    sph(g, CROW_SHEEN, 0.17, [-0.02, -0.02, z > 0 ? 0.12 : -0.12], [1.0, 1.1, 0.3]);
    return g;
  };
  const crowWingL = mkWing(0.42);
  const crowWingR = mkWing(-0.42);

  // tail: long flat black wedge, slightly fanned
  const crowTailG = new THREE.Group();
  crowTailG.position.set(-0.45, -0.05, 0);
  crowBodyG.add(crowTailG);
  cone(crowTailG, CROW_BLACK, 0.16, 0.7, [-0.3, -0.05, 0], [0, 0, Math.PI / 2 + 0.35]);
  const tail = crowTailG.children[crowTailG.children.length - 1] as THREE.Mesh;
  tail.scale.set(1, 1, 0.45);

  // legs: thin dark columns + small feet
  const mkFoot = (z: number) => {
    const g = new THREE.Group();
    g.position.set(0.05, -0.48, z);
    crowBodyG.add(g);
    cyl(g, "#23252b", 0.035, 0.04, 0.24, [0, -0.08, 0]);
    sph(g, "#23252b", 0.09, [0.06, -0.2, 0], [1.5, 0.3, 1]);
    return g;
  };
  const crowFootL = mkFoot(0.15);
  const crowFootR = mkFoot(-0.15);

  return {
    root: crow,
    refs: {
      crowBodyG, crowHeadG, crowBeakLowG,
      crowWingL, crowWingR, crowTailG, crowFootL, crowFootR,
      crowEyeL: eyeL, crowEyeR: eyeR,
    },
  };
}

// ---------------------------------------------------------------- kupu-kupu
function buildButterfly(): {
  root: THREE.Group;
  refs: Pick<GagakRefs, "buttBodyG" | "buttHeadG"
    | "buttWingUL" | "buttWingUR" | "buttWingLL" | "buttWingLR"
    | "buttEyeL" | "buttEyeR">;
} {
  const bf = new THREE.Group();
  const buttBodyG = new THREE.Group();
  bf.add(buttBodyG);

  // body: slender purple column along x (head at +x)
  cyl(buttBodyG, BUTT_BODY, 0.09, 0.12, 0.85, [-0.15, 0, 0], [0, 0, Math.PI / 2]);
  sph(buttBodyG, "#6d4aa8", 0.14, [-0.5, 0.02, 0], [1.4, 0.9, 0.9]);
  sph(buttBodyG, "#7d5cc0", 0.1, [0.05, 0.08, 0], [1.2, 0.9, 0.9]);

  // head at the front (+x) with big bright eyes + antennae
  const buttHeadG = new THREE.Group();
  buttHeadG.position.set(0.32, 0.06, 0);
  buttBodyG.add(buttHeadG);
  sph(buttHeadG, BUTT_BODY, 0.17, [0, 0, 0]);
  const { eyeL, eyeR } = makeEyes(buttHeadG, 0.1, 0.06, 0.12, 0.06, "#241d1a");
  // antennae: thin stalks ending in tiny balls
  cyl(buttHeadG, BUTT_BODY, 0.012, 0.012, 0.3, [0.16, 0.22, 0.05], [0, 0, -0.55]);
  cyl(buttHeadG, BUTT_BODY, 0.012, 0.012, 0.3, [0.16, 0.22, -0.05], [0, 0, -0.55]);
  sph(buttHeadG, "#ffd94d", 0.035, [0.24, 0.36, 0.08], [1, 1, 1], 0.4);
  sph(buttHeadG, "#ffd94d", 0.035, [0.24, 0.36, -0.08], [1, 1, 1], 0.4);

  // wings: 4 wide bright wings, pivots at the thorax top;
  // long axis along z (sideways), flap = rotation.x.
  // Upper wings orange-pink, lower wings purple, white dots so the
  // pattern reads clearly at phone scale.
  const mkWing = (x: number, z: number, upper: boolean) => {
    const g = new THREE.Group();
    g.position.set(x, 0.12, z);
    buttBodyG.add(g);
    const col = upper ? BUTT_ORANGE : BUTT_PURPLE;
    const col2 = upper ? BUTT_PINK : "#8f6fd0";
    const r = upper ? 0.55 : 0.42;
    const sx = upper ? 0.95 : 0.75;
    const sz = upper ? 1.55 : 1.1;
    sph(g, col, r, [0, 0, z > 0 ? 0.6 : -0.6], [sx, 0.08, sz]);
    sph(g, col2, r * 0.62, [upper ? -0.08 : -0.05, 0.01, z > 0 ? 0.42 : -0.42], [sx, 0.09, sz * 0.7]);
    // white dots on the wing tip
    sph(g, "#ffffff", 0.07, [0.1, 0.02, z > 0 ? 1.05 : -1.05], [1, 0.5, 1], 0.4);
    sph(g, "#ffffff", 0.05, [-0.15, 0.02, z > 0 ? 0.9 : -0.9], [1, 0.5, 1], 0.4);
    return g;
  };
  const buttWingUL = mkWing(0.12, 0.1, true);
  const buttWingUR = mkWing(0.12, -0.1, true);
  const buttWingLL = mkWing(-0.22, 0.1, false);
  const buttWingLR = mkWing(-0.22, -0.1, false);

  return {
    root: bf,
    refs: {
      buttBodyG, buttHeadG,
      buttWingUL, buttWingUR, buttWingLL, buttWingLR,
      buttEyeL: eyeL, buttEyeR: eyeR,
    },
  };
}

// ---------------------------------------------------------------- world
export function buildWorld(scene: THREE.Scene): GagakRefs {
  const g = scene as unknown as THREE.Group;

  // meadow ground (y = 0)
  const ground = groundDisc(g, "#57a83e");
  makeGrassTufts(g, 26, 31, -7, 7, -3, 3);
  const flowers = makeFlowers(g, 16, 47, -6.5, 6.5, -2.5, 2.5, (x, z) => Math.abs(x - 0.8) < 1.6 && Math.abs(z - 0.6) < 1.4);
  const bushes: THREE.Group[] = [];
  bushes.push(makeBush(g, -5.6, -2.4, 1.5, ["#2e7d32", "#359046"]));
  bushes.push(makeBush(g, 5.9, 2.6, 1.2, ["#359046", "#3f9e4d"]));
  bushes.push(makeBush(g, -6.4, 1.8, 1.2, ["#2e7d32", "#359046"]));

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

  // ---- the nest tree: big trunk rising on the RIGHT, nest on a limb ----
  const treeG = new THREE.Group();
  g.add(treeG);
  cyl(treeG, BROWN_DARK, 0.5, 0.75, 5.2, [6.2, 2.2, -1.0], [0, 0, 0.22]);
  // limb reaching LEFT toward the nest point (3.9, 4.2, -0.2)
  cyl(treeG, BROWN_DARK, 0.16, 0.22, 2.6, [5.1, 4.0, -0.6], [0, 0, Math.PI / 2 - 0.2]);
  const treeLeaves: THREE.Group[] = [];
  const leafSpots: [number, number, number, number][] = [
    [6.6, 5.6, -1.2, 1.4], [5.4, 6.1, -0.8, 1.2], [7.1, 5.0, -0.6, 1.0],
    [5.8, 6.5, -1.5, 1.0],
  ];
  leafSpots.forEach(([x, y, z, s], i) => {
    const lg = new THREE.Group();
    lg.position.set(x, y, z);
    lg.scale.setScalar(s);
    treeG.add(lg);
    sph(lg, i % 2 ? "#3f9e4d" : "#49ac57", 0.55, [0, 0, 0], [1.4, 0.6, 1]);
    sph(lg, "#57a83e", 0.35, [0.3, 0.12, 0.15], [1.3, 0.55, 0.9]);
    lg.userData.phase = i * 1.4;
    treeLeaves.push(lg);
  });

  // ---- the nest: woven bowl on the limb at (3.9, 4.2, -0.2) ----
  // placed slightly BEHIND the flight plane (z -0.2) so it never
  // occludes the crow at the close
  const nestG = new THREE.Group();
  nestG.position.set(3.9, 4.2, -0.2);
  g.add(nestG);
  cyl(nestG, "#a9743f", 0.55, 0.4, 0.3, [0, 0.05, 0]);
  cyl(nestG, "#8a5a36", 0.58, 0.58, 0.07, [0, 0.22, 0]);
  // woven rim: twig ring
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.55, 0.07, 10, 28),
    smat("#7a4e2c"),
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.24;
  rim.castShadow = true;
  nestG.add(rim);
  // a few twigs sticking out of the rim
  const tr = rng(41);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + tr() * 0.4;
    cyl(nestG, "#6b4423", 0.025, 0.03, 0.5,
      [Math.cos(a) * 0.55, 0.3, Math.sin(a) * 0.55],
      [Math.sin(a) * 0.5, 0, Math.cos(a) * 0.5]);
  }
  // shiny trinkets the crow already collected (gold bead, silver bead,
  // blue glass shard) — the nest is a collector's hoard
  sph(nestG, GOLD, 0.09, [-0.18, 0.28, 0.1], [1, 0.8, 1], 0.25);
  sph(nestG, "#dfe9f2", 0.08, [0.15, 0.28, -0.08], [1, 0.8, 1], 0.25);
  sph(nestG, "#7fc4de", 0.07, [0.02, 0.3, 0.16], [1, 0.8, 1], 0.3);

  // ---- thorny bush: the button's fall point, centre (0.8, 0, 0.6) ----
  const thornBush = new THREE.Group();
  thornBush.position.set(0.8, 0, 0.6);
  g.add(thornBush);
  sph(thornBush, "#2e7d32", 0.7, [0, 0.45, 0], [1.3, 0.8, 1]);
  sph(thornBush, "#359046", 0.5, [0.5, 0.35, 0.15], [1.2, 0.75, 1]);
  sph(thornBush, "#359046", 0.45, [-0.5, 0.32, -0.1], [1.2, 0.7, 1]);
  sph(thornBush, "#3f9e4d", 0.35, [0.1, 0.75, -0.05], [1.1, 0.7, 1]);
  // thorns: pale spikes poking out of the foliage
  const thorns: THREE.Group[] = [];
  const thr = rng(53);
  for (let i = 0; i < 10; i++) {
    const a = thr() * Math.PI * 2;
    const rr = 0.35 + thr() * 0.45;
    const tg = new THREE.Group();
    tg.position.set(Math.cos(a) * rr, 0.55 + thr() * 0.55, Math.sin(a) * rr * 0.8);
    thornBush.add(tg);
    cone(tg, "#d9c8a8", 0.045, 0.34, [0, 0.14, 0], [0, 0, (thr() - 0.5) * 1.2]);
    const c = tg.children[tg.children.length - 1] as THREE.Mesh;
    c.scale.set(1, 1, 0.6);
    tg.userData.phase = i * 1.1;
    thorns.push(tg);
  }

  // ---- low branch on the LEFT where the crow perches mid-story ----
  const branchG = new THREE.Group();
  branchG.position.set(-3.4, 2.2, -0.4);
  g.add(branchG);
  cyl(branchG, BROWN_DARK, 0.1, 0.13, 3.4, [0, 0, 0], [0, 0, Math.PI / 2 + 0.12]);
  const leaves: THREE.Group[] = [];
  const leafSpots2: [number, number, number, number][] = [
    [-1.4, 0.3, 0.1, 1.0], [1.3, 0.32, -0.1, 0.9], [0.2, 0.38, 0.15, 0.8],
  ];
  leafSpots2.forEach(([x, y, z, s], i) => {
    const lg = new THREE.Group();
    lg.position.set(x, y, z);
    lg.scale.setScalar(s);
    branchG.add(lg);
    sph(lg, i % 2 ? "#3f9e4d" : "#49ac57", 0.3, [0, 0, 0], [1.4, 0.55, 1]);
    lg.userData.phase = i * 1.4 + 0.5;
    leaves.push(lg);
  });

  // ---- the gold button (kancing emas): world-level group, the story
  // positions it each frame — in the beak, falling, in the bush, at nest.
  // Disc faces the camera (+z): cylinder axis rotated to z.
  const buttonG = new THREE.Group();
  g.add(buttonG);
  cyl(buttonG, GOLD, 0.26, 0.26, 0.07, [0, 0, 0], [Math.PI / 2, 0, 0]);
  const buttonRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.26, 0.035, 10, 32),
    smat(GOLD_DARK, 0.3),
  );
  buttonRim.castShadow = true;
  buttonG.add(buttonRim);
  // four thread holes on the face
  [[0.08, 0.08], [0.08, -0.08], [-0.08, 0.08], [-0.08, -0.08]].forEach(([x, y]) => {
    sph(buttonG, "#8a5f10", 0.032, [x, y, 0.045], [1, 1, 0.6], 0.5);
  });
  // glint: tiny white star on the face
  const buttonGlint = sph(buttonG, "#ffffff", 0.05, [-0.1, 0.1, 0.05], [1, 1, 0.5], 0.2);
  buttonGlint.castShadow = false;
  // resting spots (story reads these from userData)
  buttonG.userData.bushPos = [0.8, 1.15, 0.6];
  buttonG.userData.nestPos = [4.2, 4.5, 0.15];
  buttonG.position.set(-1.2, 3.9, 0);

  // morning sky: warm sun upper LEFT, soft clouds HIGH (y≈7–8)
  const clouds = makeClouds(g, [
    [-10, 7.5, -15, 1.5], [5, 8.0, -18, 1.8], [14, 7.0, -13, 1.1], [-19, 8.0, -17, 1.4],
  ]);
  const sun = makeSun(g, -13.5, 7.5, -22, 1.8, "#ffd94d");

  // sparkles: closing moment (line 5), around the nest
  const sparkles = makeSparkles(g, [
    [3.2, 5.0, 0.4], [3.9, 5.3, 0.3], [4.6, 4.9, 0.4],
    [3.5, 4.7, 0.6], [4.3, 5.2, 0.5], [2.9, 4.6, 0.3],
  ], 1.4);

  const crow = buildCrow();
  crow.root.scale.setScalar(1.15);
  g.add(crow.root);
  const butterfly = buildButterfly();
  butterfly.root.scale.setScalar(0.95);
  g.add(butterfly.root);

  return {
    crow: crow.root, ...crow.refs,
    butterfly: butterfly.root, ...butterfly.refs,
    buttonG, buttonGlint,
    nestG, treeG, treeLeaves,
    thornBush, thorns,
    branchG, leaves,
    clouds, sun, bushes, flowers, sparkles, ground,
  };
}
