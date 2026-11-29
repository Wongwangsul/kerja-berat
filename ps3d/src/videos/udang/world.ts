import * as THREE from "three";
import {
  sph, sphT, cone, cyl,
  groundDisc, makeSparkles, makeEyes,
} from "../../shared/kit";

export interface UdangRefs {
  shrimp: THREE.Group; shrimpBodyG: THREE.Group; shrimpHeadG: THREE.Group;
  shrimpJawG: THREE.Group; shrimpTailG: THREE.Group;
  shrimpClawL: THREE.Group; shrimpClawR: THREE.Group;
  shrimpAntL: THREE.Mesh; shrimpAntR: THREE.Mesh;
  shrimpEyeL: THREE.Mesh; shrimpEyeR: THREE.Mesh;
  sealion: THREE.Group; sealBodyG: THREE.Group; sealHeadG: THREE.Group;
  sealJawG: THREE.Group; sealFlipL: THREE.Group; sealFlipR: THREE.Group;
  sealHindL: THREE.Group; sealHindR: THREE.Group;
  sealTailG: THREE.Group; sealEarL: THREE.Group; sealEarR: THREE.Group;
  sealEyeL: THREE.Mesh; sealEyeR: THREE.Mesh;
  creviceG: THREE.Group; debrisG: THREE.Group; clogG: THREE.Group;
  currentG: THREE.Group; fishG: THREE.Group; fishHeadGs: THREE.Group[];
  bubblesG: THREE.Group; seaweed: THREE.Group[]; rays: THREE.Mesh[];
  sparkles: THREE.Group;
}

const SHRIMP = "#ff7a3c";
const SHRIMP_LIGHT = "#ffb08a";
const ORANGE_DARK = "#d96f0e";
const SEAL = "#9c7a52";
const SEAL_DARK = "#7a5c3a";
const SEAL_LIGHT = "#d9b48f";
const SEAL_CREAM = "#e8d3ae";

// ---------------------------------------------------------------- shrimp
// Diadaptasi dari PenguinUdang (udang kecil sebagai tokoh): badan tiga
// segmen tembus pandang, kepala +x, capit, antena, kipas ekor.
// Di sini udang adalah TOKOH UTAMA — skala root dibesarkan di buildWorld.
function buildShrimp(): {
  root: THREE.Group;
  refs: Pick<UdangRefs, "shrimpBodyG" | "shrimpHeadG" | "shrimpJawG" | "shrimpTailG"
    | "shrimpClawL" | "shrimpClawR" | "shrimpAntL" | "shrimpAntR"
    | "shrimpEyeL" | "shrimpEyeR">;
} {
  const shrimp = new THREE.Group();
  const shrimpBodyG = new THREE.Group();
  shrimp.add(shrimpBodyG);

  // body: three overlapping translucent orange segments, curving down-back
  sphT(shrimpBodyG, SHRIMP, 0.22, 0.92, [0.1, 0, 0], [1.4, 1, 0.85]);
  sphT(shrimpBodyG, SHRIMP, 0.19, 0.92, [-0.18, -0.06, 0], [1.3, 1, 0.85]);
  sphT(shrimpBodyG, SHRIMP_LIGHT, 0.16, 0.92, [-0.4, -0.16, 0], [1.2, 1, 0.85]);
  // pale belly stripe
  sphT(shrimpBodyG, "#ffd9c2", 0.12, 0.9, [0.02, -0.14, 0], [1.5, 0.6, 0.7]);

  // head at the front (+x): small ball + stalked eyes
  const shrimpHeadG = new THREE.Group();
  shrimpHeadG.position.set(0.34, 0.04, 0);
  shrimpBodyG.add(shrimpHeadG);
  sphT(shrimpHeadG, SHRIMP, 0.14, 0.95, [0, 0, 0]);
  const mkEyeStalk = (z: number) => {
    cyl(shrimpHeadG, SHRIMP, 0.02, 0.02, 0.16, [0.05, 0.12, z]);
    const e = sph(shrimpHeadG, "#241d1a", 0.045, [0.06, 0.22, z], [1, 1, 1], 0.25);
    return e;
  };
  const shrimpEyeL = mkEyeStalk(0.09);
  const shrimpEyeR = mkEyeStalk(-0.09);
  // little mandible jaw (speaking)
  const shrimpJawG = new THREE.Group();
  shrimpJawG.position.set(0.08, -0.1, 0);
  shrimpHeadG.add(shrimpJawG);
  sphT(shrimpJawG, ORANGE_DARK, 0.05, 0.95, [0.03, -0.02, 0], [1.4, 0.5, 0.9]);

  // antennae: two long thin feelers sweeping forward-up
  const mkAnt = (z: number, tilt: number) => {
    const a = cyl(shrimpHeadG, "#ff9a5c", 0.012, 0.008, 0.45, [0.26, 0.13, z], [0, 0, -0.9 + tilt]);
    a.castShadow = false;
    return a;
  };
  const shrimpAntL = mkAnt(0.06, 0.15);
  const shrimpAntR = mkAnt(-0.06, -0.15);

  // tail fan: flattened fan of three lobes at the back
  const shrimpTailG = new THREE.Group();
  shrimpTailG.position.set(-0.55, -0.2, 0);
  shrimpBodyG.add(shrimpTailG);
  sphT(shrimpTailG, SHRIMP, 0.14, 0.9, [-0.12, 0, 0], [1.4, 0.3, 0.9]);
  sphT(shrimpTailG, SHRIMP_LIGHT, 0.11, 0.9, [-0.14, 0.02, 0.12], [1.2, 0.25, 0.7]);
  sphT(shrimpTailG, SHRIMP_LIGHT, 0.11, 0.9, [-0.14, 0.02, -0.12], [1.2, 0.25, 0.7]);

  // small claws: thin arms + tiny pincer balls, pivot at the front underside
  const mkClaw = (z: number) => {
    const g = new THREE.Group();
    g.position.set(0.22, -0.12, z);
    shrimpBodyG.add(g);
    cyl(g, SHRIMP, 0.025, 0.02, 0.22, [0.08, -0.02, 0], [0, 0, -1.1]);
    sphT(g, ORANGE_DARK, 0.05, 0.95, [0.18, -0.1, 0]);
    return g;
  };
  const shrimpClawL = mkClaw(0.12);
  const shrimpClawR = mkClaw(-0.12);
  // little swimmeret legs under the belly (static, wiggle via body)
  for (let i = 0; i < 3; i++) {
    cyl(shrimpBodyG, SHRIMP_LIGHT, 0.015, 0.012, 0.12,
      [-0.05 - i * 0.14, -0.2, 0.1], [0.4, 0, 0]);
    cyl(shrimpBodyG, SHRIMP_LIGHT, 0.015, 0.012, 0.12,
      [-0.05 - i * 0.14, -0.2, -0.1], [-0.4, 0, 0]);
  }

  return {
    root: shrimp,
    refs: {
      shrimpBodyG, shrimpHeadG, shrimpJawG, shrimpTailG,
      shrimpClawL, shrimpClawR, shrimpAntL, shrimpAntR,
      shrimpEyeL, shrimpEyeR,
    },
  };
}

// ---------------------------------------------------------------- sea lion
// Faces +x at ry=0 (same convention as the shark/dog): snout + eyes at +x,
// hind flippers fanning at -x. Long torpedo body, no dorsal fin.
function buildSealion(): {
  root: THREE.Group;
  refs: Pick<UdangRefs, "sealBodyG" | "sealHeadG" | "sealJawG"
    | "sealFlipL" | "sealFlipR" | "sealHindL" | "sealHindR"
    | "sealTailG" | "sealEarL" | "sealEarR" | "sealEyeL" | "sealEyeR">;
} {
  const seal = new THREE.Group();
  const sealBodyG = new THREE.Group();
  seal.add(sealBodyG);

  // body: long slim torpedo + pale belly + darker back
  sph(sealBodyG, SEAL, 1.0, [0, 0, 0], [2.0, 0.72, 0.66]);
  sph(sealBodyG, SEAL_LIGHT, 0.8, [0.1, -0.3, 0], [1.9, 0.5, 0.58]);
  sph(sealBodyG, SEAL_DARK, 0.7, [-0.3, 0.32, 0], [1.7, 0.5, 0.58]);

  // head: round, slightly forward; short blunt snout at the front
  const sealHeadG = new THREE.Group();
  sealHeadG.position.set(1.75, 0.12, 0);
  sealBodyG.add(sealHeadG);
  sph(sealHeadG, SEAL, 0.55, [0, 0, 0], [1.05, 0.95, 0.9]);
  sph(sealHeadG, SEAL_LIGHT, 0.3, [0.3, -0.12, 0], [1.25, 0.75, 0.85]);
  // blunt nose tip
  sph(sealHeadG, "#3a2a1c", 0.09, [0.56, 0.02, 0], [1, 0.8, 0.9], 0.4);
  const { eyeL, eyeR } = makeEyes(sealHeadG, 0.3, 0.2, 0.34, 0.075);
  // whiskers: thin pale strands fanning forward from the muzzle
  [-0.12, 0, 0.12].forEach((dy) => {
    const w1 = cyl(sealHeadG, SEAL_CREAM, 0.012, 0.008, 0.4, [0.62, -0.06 + dy, 0.22], [0, 0.5, -1.2]);
    w1.castShadow = false;
    const w2 = cyl(sealHeadG, SEAL_CREAM, 0.012, 0.008, 0.4, [0.62, -0.06 + dy, -0.22], [0, -0.5, -1.2]);
    w2.castShadow = false;
  });
  // lower jaw (speaking): tucked under the muzzle
  const sealJawG = new THREE.Group();
  sealJawG.position.set(0.28, -0.26, 0);
  sealHeadG.add(sealJawG);
  sph(sealJawG, SEAL_LIGHT, 0.28, [0.05, -0.04, 0], [1.25, 0.42, 0.8]);

  // small round ears on top of the head (sea lions have external ears)
  const mkEar = (z: number) => {
    const g = new THREE.Group();
    g.position.set(-0.08, 0.48, z);
    sealHeadG.add(g);
    sph(g, SEAL_DARK, 0.09, [0, 0.04, 0], [1, 1.1, 0.6]);
    return g;
  };
  const sealEarL = mkEar(0.3);
  const sealEarR = mkEar(-0.3);

  // front flippers: long flat paddles, pivot at the shoulder
  const mkFlip = (z: number) => {
    const g = new THREE.Group();
    g.position.set(0.85, -0.35, z);
    sealBodyG.add(g);
    sph(g, SEAL_DARK, 0.5, [0.1, -0.28, z > 0 ? 0.14 : -0.14], [1.6, 0.28, 0.55]);
    sph(g, SEAL, 0.3, [0.35, -0.45, z > 0 ? 0.2 : -0.2], [1.3, 0.25, 0.5]);
    return g;
  };
  const sealFlipL = mkFlip(0.55);
  const sealFlipR = mkFlip(-0.55);

  // hind flippers: fan out at the rear, pivot at the hip so they can
  // scissor (swim kick) and spread wide when blocking the current
  const mkHind = (z: number) => {
    const g = new THREE.Group();
    g.position.set(-1.85, -0.05, z);
    sealBodyG.add(g);
    sph(g, SEAL_DARK, 0.45, [-0.25, -0.05, z > 0 ? 0.18 : -0.18], [1.5, 0.3, 0.5]);
    return g;
  };
  const sealHindL = mkHind(0.3);
  const sealHindR = mkHind(-0.3);

  // tail nub: small rounded tip between the hind flippers
  const sealTailG = new THREE.Group();
  sealTailG.position.set(-2.05, 0.05, 0);
  sealBodyG.add(sealTailG);
  sph(sealTailG, SEAL_DARK, 0.16, [-0.08, 0, 0], [1.2, 0.7, 0.7]);

  return {
    root: seal,
    refs: {
      sealBodyG, sealHeadG, sealJawG,
      sealFlipL, sealFlipR, sealHindL, sealHindR,
      sealTailG, sealEarL, sealEarR,
      sealEyeL: eyeL, sealEyeR: eyeR,
    },
  };
}

// ---------------------------------------------------------------- world
export function buildWorld(scene: THREE.Scene): UdangRefs {
  const g = scene as unknown as THREE.Group;

  // sandy floor
  const sandG = new THREE.Group();
  sandG.position.y = -2.2;
  g.add(sandG);
  groundDisc(sandG, "#d9c08a");
  // coral reef mounds + grey rocks on the sand
  const coralCols = ["#a86fd6", "#ff9a5c", "#f28ba8", "#c98af2"];
  [[-4.6, -1.4], [-3.2, -2.4], [-0.6, -2.6], [0.8, -2.2], [4.6, -2.2], [5.4, -1.2], [-5.4, -2.0]].forEach(([x, z], i) => {
    sph(sandG, coralCols[i % coralCols.length], 0.5, [x, 0.2, z], [1, 0.7, 1]);
    sph(sandG, coralCols[(i + 1) % coralCols.length], 0.35, [x + 0.5, 0.15, z + 0.3], [1, 0.7, 1]);
  });
  [[-3.8, -0.9], [1.6, -1.6], [-1.8, -1.2]].forEach(([x, z]) => {
    sph(sandG, "#9a9a92", 0.55, [x, 0.15, z], [1.3, 0.6, 1]);
  });
  // mid-ground coral + shells so the lower band of the tall frame is not
  // empty sand
  [[-1.5, -1.8], [0.2, -2.0], [4.0, -1.8], [-2.6, -2.2]].forEach(([x, z], i) => {
    sph(sandG, coralCols[(i + 2) % coralCols.length], 0.4, [x, 0.15, z], [1, 0.65, 1]);
  });
  [[-1.0, -1.0], [0.9, -1.3], [-3.0, -1.5]].forEach(([x, z]) => {
    sph(sandG, "#f2e8d5", 0.16, [x, 0.08, z], [1.3, 0.5, 1], 0.7);
  });

  // ---- the crevice: two coral mounds flanking a dark gap (the story's
  // centre). Left mound at x=-1.3, right mound at x=1.1, gap ~x -0.5..0.5.
  const creviceG = new THREE.Group();
  g.add(creviceG);
  sph(creviceG, "#a86fd6", 0.85, [-1.3, -1.55, 0.1], [1.25, 0.8, 1.05]);
  sph(creviceG, "#ff9a5c", 0.5, [-1.75, -1.45, 0.55], [1, 0.6, 1]);
  sph(creviceG, "#c98af2", 0.4, [-0.95, -1.5, -0.35], [1, 0.6, 1]);
  sph(creviceG, "#f28ba8", 0.85, [1.15, -1.55, 0.1], [1.25, 0.8, 1.05]);
  sph(creviceG, "#ff9a5c", 0.5, [1.6, -1.45, 0.55], [1, 0.6, 1]);
  sph(creviceG, "#a86fd6", 0.4, [0.85, -1.5, -0.35], [1, 0.6, 1]);
  // dark gap between the mounds (the crevice mouth itself)
  sph(creviceG, "#4a2d5e", 0.42, [-0.05, -1.35, 0.35], [1.1, 0.75, 0.5], 0.95);
  // coral caps crowning the mounds
  sph(creviceG, "#ff9a5c", 0.3, [-1.3, -0.75, 0.15], [1, 0.7, 1]);
  sph(creviceG, "#f28ba8", 0.3, [1.15, -0.75, 0.15], [1, 0.7, 1]);

  // ---- food scraps: pale crumbs scattered at the crevice mouth, ready
  // to be swept (line 1) and pushed by the current (line 2)
  const debrisG = new THREE.Group();
  g.add(debrisG);
  const crumbSpots: [number, number, number, number][] = [
    [-0.55, -1.15, 0.75, 0.11], [-0.25, -1.25, 0.8, 0.09], [0.05, -1.18, 0.78, 0.12],
    [0.35, -1.28, 0.75, 0.08], [-0.4, -1.05, 0.7, 0.09], [0.15, -1.02, 0.72, 0.1],
    [-0.75, -1.35, 0.7, 0.08], [0.55, -1.32, 0.72, 0.09],
  ];
  crumbSpots.forEach(([x, y, z, r], i) => {
    const c = sph(debrisG, i % 2 === 0 ? "#f2e8d5" : "#e8d9a8", r, [x, y, z], [1.2, 0.7, 1], 0.85);
    c.userData.hx = x; c.userData.hy = y; c.userData.hz = z;
  });

  // ---- clog: the same crumbs piled up, sealing the crevice mouth
  // (grows in line 2; cleared in line 5). Built at the gap, scaled 0
  // until the current pushes the scraps in.
  const clogG = new THREE.Group();
  clogG.position.set(-0.05, -1.2, 0.55);
  g.add(clogG);
  sph(clogG, "#e8d9a8", 0.3, [0, 0.05, 0.1], [1.3, 0.8, 0.8], 0.85);
  sph(clogG, "#f2e8d5", 0.22, [-0.25, -0.02, 0.15], [1.2, 0.75, 0.8], 0.85);
  sph(clogG, "#e8d9a8", 0.2, [0.25, -0.05, 0.12], [1.2, 0.75, 0.8], 0.85);
  sph(clogG, "#f2e8d5", 0.16, [0, 0.28, 0.1], [1.1, 0.8, 0.8], 0.85);
  sph(clogG, "#d9c08a", 0.14, [-0.12, 0.12, 0.2], [1, 0.7, 0.8], 0.85);
  clogG.scale.setScalar(0.001);

  // ---- current streaks: translucent pale streaks flowing leftwards,
  // visible only while the current pushes (line 2) and while the sea
  // lion blocks it (line 5)
  const currentG = new THREE.Group();
  currentG.visible = false;
  g.add(currentG);
  for (let i = 0; i < 5; i++) {
    const s = sphT(currentG, "#cfeeff", 0.09, 0.45, [0, 0, 0], [4.5, 1, 1]);
    s.castShadow = false;
    s.userData.lane = i;
  }

  // ---- distant fish school: six tiny fish far right/back, swimming
  // home toward the reef in line 4. Hidden until then.
  const fishG = new THREE.Group();
  fishG.visible = false;
  g.add(fishG);
  const fishHeadGs: THREE.Group[] = [];
  const fishCols = ["#ffd94d", "#ff9a5c", "#7fd4ff", "#ffd94d", "#f28ba8", "#7fd4ff"];
  for (let i = 0; i < 6; i++) {
    const fg = new THREE.Group();
    fg.position.set(4.6 + (i % 3) * 0.5, 0.9 + Math.floor(i / 3) * 0.45, -2.2 + (i % 2) * 0.3);
    fg.scale.setScalar(0.55);
    fg.userData.phase = i * 1.1;
    fishG.add(fg);
    const body = new THREE.Group();
    fg.add(body);
    sph(body, fishCols[i], 0.22, [0, 0, 0], [1.5, 0.8, 0.6]);
    cone(body, fishCols[i], 0.14, 0.3, [-0.42, 0, 0], [0, 0, Math.PI / 2]);
    const head = new THREE.Group();
    head.position.set(0.3, 0, 0);
    body.add(head);
    sph(head, "#241d1a", 0.035, [0.05, 0.06, 0.12], [1, 1, 1], 0.25);
    sph(head, "#241d1a", 0.035, [0.05, 0.06, -0.12], [1, 1, 1], 0.25);
    fishHeadGs.push(head);
  }

  // seaweed: cluster near the coral (right) + a pair on the left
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
  for (let b = 0; b < 5; b++) {
    seaweed.push(mkBlade(3.6 + (b % 3) * 0.45, -1.2 + Math.floor(b / 3) * 0.8, 1.6 + (b % 3) * 0.5, b % 2 === 0 ? "#2e8b57" : "#3aa76d", b * 0.9));
  }
  seaweed.push(mkBlade(-4.8, -1.6, 1.8, "#2e8b57", 4.2));
  seaweed.push(mkBlade(-4.3, -0.9, 1.4, "#3aa76d", 5.1));
  seaweed.push(mkBlade(1.2, -2.4, 1.5, "#2e8b57", 6.0));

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

  // closing sparkles around the clean coral
  const sparkles = makeSparkles(g, [
    [-0.05, -0.7, 0.9], [-0.6, -1.0, 0.8], [0.5, -1.0, 0.8],
    [-1.3, -0.6, 0.7], [1.15, -0.6, 0.7], [-0.05, -0.3, 0.9],
    [0.9, -1.4, 0.8],
  ], 1.2);

  const shrimp = buildShrimp();
  shrimp.root.scale.setScalar(2.0); // tokoh utama: kecil tapi harus terbaca
  g.add(shrimp.root);
  const sealion = buildSealion();
  sealion.root.scale.setScalar(0.85); // lebih kecil dari hiu agar tidak menutupi udang
  g.add(sealion.root);

  return {
    shrimp: shrimp.root, ...shrimp.refs,
    sealion: sealion.root, ...sealion.refs,
    creviceG, debrisG, clogG, currentG, fishG, fishHeadGs,
    bubblesG, seaweed, rays, sparkles,
  };
}
