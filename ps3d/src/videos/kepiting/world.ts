import * as THREE from "three";
import {
  sph, sphT, cone, cyl,
  groundDisc, makeSparkles, makeEyes,
} from "../../shared/kit";

export interface KepitingRefs {
  crab: THREE.Group; crabBodyG: THREE.Group;
  crabJawG: THREE.Group; crabClawL: THREE.Group; crabClawR: THREE.Group;
  crabLegL: THREE.Group; crabLegR: THREE.Group;
  crabEyeL: THREE.Mesh; crabEyeR: THREE.Mesh;
  fish: THREE.Group; fishBodyG: THREE.Group; fishHeadG: THREE.Group;
  fishJawG: THREE.Group; fishWingL: THREE.Group; fishWingR: THREE.Group;
  fishTailG: THREE.Group; fishDorsalG: THREE.Group;
  fishEyeL: THREE.Mesh; fishEyeR: THREE.Mesh;
  pitG: THREE.Group; slideG: THREE.Group; markerG: THREE.Group;
  markerDots: THREE.Mesh[];
  wavesG: THREE.Group; bubblesG: THREE.Group;
  seaweed: THREE.Group[]; rays: THREE.Mesh[];
  sparkles: THREE.Group;
}

const CRAB_RED = "#e0533d";
const CRAB_DARK = "#b23a2c";
const CRAB_ORANGE = "#ff7a3c";
const FISH_BLUE = "#5fb3e6";
const FISH_DARK = "#2f7fb2";
const FISH_BELLY = "#e8f4fb";
const FISH_WING = "#7fd4ff";
const SAND = "#d9c08a";
const SAND_DARK = "#c2a468";

// ---------------------------------------------------------------- crab
// Diadaptasi dari PausKepiting (kepiting yang sama): badan kubah pipih,
// mata bertangkai di depan (+x), capit, kaki berjalan. Di sini kepiting
// adalah TOKOH UTAMA — skala root dibesarkan di buildWorld — dan ia
// berjalan MENYAMPING: menghadap kamera (ry=-pi/2) sambil bergeser di x.
function buildCrab(): {
  root: THREE.Group;
  refs: Pick<KepitingRefs, "crabBodyG" | "crabJawG" | "crabClawL" | "crabClawR"
    | "crabLegL" | "crabLegR" | "crabEyeL" | "crabEyeR">;
} {
  const crab = new THREE.Group();
  const crabBodyG = new THREE.Group();
  crab.add(crabBodyG);

  // body: flattened dome, faces +x (front = claws/eyes at +x)
  sph(crabBodyG, CRAB_RED, 0.35, [0, 0, 0], [1.3, 0.65, 1]);
  sph(crabBodyG, CRAB_DARK, 0.28, [-0.05, 0.14, 0], [1.2, 0.6, 0.95]);
  sph(crabBodyG, CRAB_ORANGE, 0.2, [0.1, 0.12, 0], [1.2, 0.5, 0.9]);
  // eye stalks + glossy eyes at the front-top
  cyl(crabBodyG, CRAB_RED, 0.03, 0.035, 0.22, [0.32, 0.28, 0.16], [0, 0, -0.25]);
  cyl(crabBodyG, CRAB_RED, 0.03, 0.035, 0.22, [0.32, 0.28, -0.16], [0, 0, -0.25]);
  const { eyeL, eyeR } = makeEyes(crabBodyG, 0.38, 0.4, 0.16, 0.07);
  // lower jaw (speaking) under the front
  const crabJawG = new THREE.Group();
  crabJawG.position.set(0.3, -0.18, 0);
  crabBodyG.add(crabJawG);
  sph(crabJawG, CRAB_DARK, 0.12, [0.05, -0.02, 0], [1.4, 0.5, 0.9]);

  // claws: arm + pincer ball + two pincer tips; near claw (z+) bigger
  const mkClaw = (z: number, s: number) => {
    const g = new THREE.Group();
    g.position.set(0.42, -0.02, z);
    crabBodyG.add(g);
    cyl(g, CRAB_RED, 0.05, 0.06, 0.3, [0.08, 0, 0], [0, 0, -Math.PI / 2 + 0.35]);
    sph(g, CRAB_RED, 0.16 * s, [0.3, 0.05, 0], [1.25, 0.95, 0.85]);
    cone(g, CRAB_DARK, 0.05, 0.16, [0.48, 0.14, 0], [0, 0, -Math.PI / 2 - 0.3]);
    cone(g, CRAB_DARK, 0.05, 0.16, [0.48, -0.04, 0], [0, 0, -Math.PI / 2 + 0.35]);
    return g;
  };
  const crabClawL = mkClaw(0.32, 1.15);
  const crabClawR = mkClaw(-0.32, 1.0);

  // walking legs: three thin legs per side, angled down-out — these do
  // the sideways scuttle (animated in story via leg-group rotation)
  const mkLegs = (zSign: number) => {
    const g = new THREE.Group();
    crabBodyG.add(g);
    [-0.18, 0.02, 0.2].forEach((x, i) => {
      const ang = (i - 1) * 0.45;
      cyl(g, CRAB_DARK, 0.025, 0.02, 0.42, [x, -0.22, zSign * 0.32], [zSign * 0.9, 0, ang * 0.4]);
    });
    return g;
  };
  const crabLegL = mkLegs(1);
  const crabLegR = mkLegs(-1);

  return { root: crab, refs: { crabBodyG, crabJawG, crabClawL, crabClawR, crabLegL, crabLegR, crabEyeL: eyeL, crabEyeR: eyeR } };
}

// ---------------------------------------------------------------- flying fish
// Ikan Terbang: badan torpedo biru-perak menghadap +x, sirip dada BESAR
// membentang seperti sayap (ciri khas ikan terbang), sirip punggung,
// ekor bercabang. Sayap adalah bagian yang paling mudah dibaca di HP.
function buildFlyingFish(): {
  root: THREE.Group;
  refs: Pick<KepitingRefs, "fishBodyG" | "fishHeadG" | "fishJawG"
    | "fishWingL" | "fishWingR" | "fishTailG" | "fishDorsalG"
    | "fishEyeL" | "fishEyeR">;
} {
  const fish = new THREE.Group();
  const fishBodyG = new THREE.Group();
  fish.add(fishBodyG);

  // body: torpedo + pale belly + darker back stripe
  sph(fishBodyG, FISH_BLUE, 0.5, [0, 0, 0], [1.9, 0.85, 0.7]);
  sph(fishBodyG, FISH_BELLY, 0.42, [0.05, -0.2, 0], [1.8, 0.6, 0.62]);
  sph(fishBodyG, FISH_DARK, 0.35, [-0.2, 0.25, 0], [1.6, 0.55, 0.6]);
  // silvery scale sheen patches (kilau sisik — the guide light in line 5)
  sph(fishBodyG, "#bfe6ff", 0.18, [0.45, 0.1, 0.28], [1.4, 0.7, 0.4], 0.45);
  sph(fishBodyG, "#bfe6ff", 0.15, [-0.1, 0.05, -0.3], [1.4, 0.7, 0.4], 0.45);

  // head at the front (+x)
  const fishHeadG = new THREE.Group();
  fishHeadG.position.set(0.85, 0.05, 0);
  fishBodyG.add(fishHeadG);
  sph(fishHeadG, FISH_BLUE, 0.32, [0, 0, 0], [1.1, 0.95, 0.9]);
  sph(fishHeadG, FISH_BELLY, 0.2, [0.12, -0.14, 0], [1.2, 0.6, 0.85]);
  const { eyeL, eyeR } = makeEyes(fishHeadG, 0.16, 0.12, 0.26, 0.07);
  // lower jaw (speaking)
  const fishJawG = new THREE.Group();
  fishJawG.position.set(0.12, -0.2, 0);
  fishHeadG.add(fishJawG);
  sph(fishJawG, FISH_BELLY, 0.18, [0.05, -0.03, 0], [1.3, 0.45, 0.8]);

  // wings: the great pectoral fins, spread wide like a glider.
  // Pivot at the shoulder so they can fold (glide) and flap (swoop).
  const mkWing = (zSign: number) => {
    const g = new THREE.Group();
    g.position.set(0.25, 0.05, zSign * 0.3);
    fishBodyG.add(g);
    // main wing membrane: big flattened lobe sweeping back-out
    // (centred behind the shoulder so it never pokes past the head)
    sph(g, FISH_WING, 0.55, [-0.25, 0.05, zSign * 0.55], [1.3, 0.14, 1.05]);
    sph(g, FISH_DARK, 0.4, [-0.5, 0.08, zSign * 0.75], [1.2, 0.12, 0.9]);
    // wing tip
    sph(g, "#9adcf5", 0.22, [-0.7, 0.1, zSign * 1.05], [1.2, 0.12, 0.8]);
    return g;
  };
  const fishWingL = mkWing(1);
  const fishWingR = mkWing(-1);

  // dorsal fin on top
  const fishDorsalG = new THREE.Group();
  fishDorsalG.position.set(-0.15, 0.35, 0);
  fishBodyG.add(fishDorsalG);
  sph(fishDorsalG, FISH_DARK, 0.3, [0, 0.1, 0], [1.4, 0.5, 0.35]);

  // tail: forked lobes at the back
  const fishTailG = new THREE.Group();
  fishTailG.position.set(-0.9, 0, 0);
  fishBodyG.add(fishTailG);
  sph(fishTailG, FISH_DARK, 0.28, [-0.2, 0.12, 0], [1.3, 0.5, 0.4]);
  sph(fishTailG, FISH_DARK, 0.28, [-0.2, -0.12, 0], [1.3, 0.5, 0.4]);

  return {
    root: fish,
    refs: {
      fishBodyG, fishHeadG, fishJawG, fishWingL, fishWingR,
      fishTailG, fishDorsalG, fishEyeL: eyeL, fishEyeR: eyeR,
    },
  };
}

// ---------------------------------------------------------------- world
export function buildWorld(scene: THREE.Scene): KepitingRefs {
  const g = scene as unknown as THREE.Group;

  // sandy floor
  const sandG = new THREE.Group();
  sandG.position.y = -2.2;
  g.add(sandG);
  groundDisc(sandG, SAND);
  // shells + pebbles + low coral so the lower band is not empty sand
  [[-4.4, -1.2], [-2.9, -1.9], [3.9, -1.7], [4.7, -0.9], [-1.4, -2.1], [2.6, -2.3]].forEach(([x, z]) => {
    sph(sandG, "#f2e8d5", 0.16, [x, 0.08, z], [1.3, 0.5, 1], 0.7);
  });
  [[-3.6, -0.8], [1.8, -1.5], [-5.0, -1.8]].forEach(([x, z]) => {
    sph(sandG, "#9a9a92", 0.5, [x, 0.15, z], [1.3, 0.6, 1]);
  });
  const coralCols = ["#a86fd6", "#ff9a5c", "#f28ba8", "#c98af2"];
  [[-4.9, -2.2], [5.1, -2.2], [-3.4, -2.5]].forEach(([x, z], i) => {
    sph(sandG, coralCols[i % coralCols.length], 0.45, [x, 0.2, z], [1, 0.7, 1]);
  });

  // ---- the sand pit (lubang pasir): dark crater at the centre of the
  // crab's path, rimmed by sand mounds. pitG scales up in line 2 when
  // the sand slides and the hole gapes wider.
  const pitG = new THREE.Group();
  pitG.position.set(0.2, -2.05, 0.3);
  g.add(pitG);
  sph(pitG, "#6b4a26", 0.62, [0, 0.05, 0], [1.5, 0.35, 1.1], 0.95);
  sph(pitG, "#4a2f16", 0.42, [0, 0.1, 0], [1.4, 0.3, 1.0], 0.95);
  sph(pitG, "#2e1d0c", 0.24, [0, 0.16, 0], [1.3, 0.3, 0.9], 0.95);
  // rim mounds
  [[-0.85, 0.1], [0.85, 0.05], [-0.5, -0.55], [0.55, -0.5], [0, 0.62]].forEach(([x, z], i) => {
    sph(pitG, i % 2 === 0 ? SAND : SAND_DARK, 0.3, [x, 0.08, z], [1.2, 0.55, 1]);
  });

  // ---- sand slide (pasir longsor): a fresh sand mound that slides over
  // the path in line 2, blocking the direct route. Scale 0 until then.
  const slideG = new THREE.Group();
  slideG.position.set(1.35, -2.0, 0.35);
  g.add(slideG);
  sph(slideG, SAND_DARK, 0.5, [0, 0.18, 0], [1.4, 0.6, 1.1]);
  sph(slideG, SAND, 0.38, [-0.35, 0.12, 0.15], [1.3, 0.55, 1]);
  sph(slideG, SAND_DARK, 0.3, [0.35, 0.1, -0.1], [1.2, 0.5, 1]);
  sph(slideG, SAND, 0.2, [0, 0.42, 0.05], [1.1, 0.6, 1]);
  slideG.scale.setScalar(0.001);

  // ---- safe-path markers: five golden glowing dots the flying fish
  // lights one by one in line 5 ("ikuti kilau sisikku"). They trace the
  // detour around the pit, front side (z ~ 1.3).
  const markerG = new THREE.Group();
  g.add(markerG);
  const markerDots: THREE.Mesh[] = [];
  const markerSpots: [number, number, number][] = [
    [-1.0, -1.88, 1.5], [-0.3, -1.88, 1.55], [0.45, -1.88, 1.55],
    [1.2, -1.88, 1.5], [1.95, -1.88, 1.4],
  ];
  markerSpots.forEach(([x, y, z]) => {
    const d = sph(markerG, "#ffd94d", 0.22, [x, y, z], [1, 1, 1], 0.4);
    d.castShadow = false;
    const core = sph(markerG, "#fff7c0", 0.1, [x, y + 0.08, z], [1, 1, 1], 0.3);
    core.castShadow = false;
    core.userData.isCore = true;
    d.userData.core = core;
    d.scale.setScalar(0.001);
    core.scale.setScalar(0.001);
    markerDots.push(d);
  });

  // ---- waves above: a row of translucent crest blobs at the surface
  // (y ~ 3.6), swaying in story. The flying fish glides just under them.
  const wavesG = new THREE.Group();
  g.add(wavesG);
  for (let i = 0; i < 9; i++) {
    const x = -5.6 + i * 1.4;
    const w = sphT(wavesG, "#bfe6ff", 0.85, 0.5, [x, 3.6 + (i % 2) * 0.25, -1.2], [1.6, 0.45, 1]);
    w.castShadow = false;
    w.userData.baseY = 3.6 + (i % 2) * 0.25;
    w.userData.phase = i * 0.8;
  }
  // thin bright surface line
  const surf = sphT(wavesG, "#dff2ff", 0.4, 0.35, [0, 3.85, -1.2], [14, 0.3, 1]);
  surf.castShadow = false;

  // seaweed: cluster left + right edges of the sand
  const seaweed: THREE.Group[] = [];
  const mkBlade = (x: number, z: number, h: number, color: string, phase: number) => {
    const blade = new THREE.Group();
    blade.position.set(x, -2.2, z);
    blade.userData.phase = phase;
    g.add(blade);
    for (let s = 0; s < 4; s++) {
      sph(blade, color, 0.22 - s * 0.03, [0.05 * s, 0.25 + s * (h / 4), 0], [0.7, 1.3, 0.5]);
    }
    return blade;
  };
  for (let b = 0; b < 4; b++) {
    seaweed.push(mkBlade(4.3 + (b % 2) * 0.5, -1.3 + Math.floor(b / 2) * 0.9, 1.5 + (b % 2) * 0.5, b % 2 === 0 ? "#2e8b57" : "#3aa76d", b * 0.9));
  }
  seaweed.push(mkBlade(-5.0, -1.5, 1.7, "#2e8b57", 4.2));
  seaweed.push(mkBlade(-4.5, -0.8, 1.3, "#3aa76d", 5.1));

  // light rays from the surface
  const rays: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const ray = new THREE.Mesh(new THREE.ConeGeometry(1.1, 9, 20, 1, true),
      new THREE.MeshBasicMaterial({ color: "#bfe6ff", transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide }));
    ray.position.set(-4 + i * 4, 3.5, -4);
    ray.rotation.z = 0.25;
    g.add(ray);
    rays.push(ray);
  }

  // ambient bubbles rising (loop)
  const bubblesG = new THREE.Group();
  g.add(bubblesG);
  for (let i = 0; i < 12; i++) {
    sphT(bubblesG, "#dff2ff", 0.09, 0.6, [0, 0, 0]);
  }

  // closing sparkles along the safe path + above the finish point
  const sparkles = makeSparkles(g, [
    [-1.0, -1.55, 1.55], [-0.3, -1.55, 1.6], [0.45, -1.55, 1.6],
    [1.2, -1.55, 1.55], [1.95, -1.55, 1.45], [2.4, -1.2, 1.2],
    [2.4, 0.6, 0.8], [1.6, 1.4, 0.8],
  ], 1.2);

  const crab = buildCrab();
  crab.root.scale.setScalar(1.9); // tokoh utama: kecil tapi harus terbaca
  g.add(crab.root);
  const fish = buildFlyingFish();
  fish.root.scale.setScalar(1.15);
  g.add(fish.root);

  return {
    crab: crab.root, ...crab.refs,
    fish: fish.root, ...fish.refs,
    pitG, slideG, markerG, markerDots,
    wavesG, bubblesG, seaweed, rays, sparkles,
  };
}
