import * as THREE from "three";
import {
  sph, sphT, cone, cyl,
  groundDisc, makeSparkles, makeEyes,
} from "../../shared/kit";

export interface BintangRefs {
  starfish: THREE.Group; starBodyG: THREE.Group;
  starArms: THREE.Group[]; starMouth: THREE.Mesh;
  starEyeL: THREE.Mesh; starEyeR: THREE.Mesh;
  octo: THREE.Group; octoBodyG: THREE.Group; octoHeadG: THREE.Group;
  octoMouthG: THREE.Group; octoArms: THREE.Group[]; octoArmTips: THREE.Group[];
  octoEyeL: THREE.Mesh; octoEyeR: THREE.Mesh;
  rockG: THREE.Group; rockCrevice: THREE.Mesh;
  waveG: THREE.Group; waveBalls: THREE.Group[];
  bubblesG: THREE.Group; burstG: THREE.Group; planktonG: THREE.Group;
  seaweed: THREE.Group[]; rays: THREE.Mesh[];
  sparkles: THREE.Group;
}

const STAR_ORANGE = "#ff7f2a";
const STAR_LIGHT = "#ffa54d";
const STAR_DARK = "#e05e12";
const OCTO_PURPLE = "#8a5fd0";
const OCTO_LIGHT = "#a87fe0";
const OCTO_DARK = "#6b3fb0";
const OCTO_BELLY = "#c9a8f2";
const ROCK = "#c97b4a";
const ROCK_DARK = "#a85e32";
const ROCK_LIGHT = "#e08a4e";

// ---------------------------------------------------------------- starfish
// Built facing +z (toward the camera): five arms radiating in the x-y plane,
// stuck upright on the coral rock. Arm 0 points straight up; arm 3 points
// down-right (toward the octopus) — the arm that almost peels off in line 2.
function buildStarfish(): {
  root: THREE.Group;
  refs: Pick<BintangRefs, "starBodyG" | "starArms" | "starMouth" | "starEyeL" | "starEyeR">;
} {
  const starfish = new THREE.Group();
  const starBodyG = new THREE.Group();
  starfish.add(starBodyG);

  // central disc
  sph(starBodyG, STAR_ORANGE, 0.45, [0, 0, 0], [1, 1, 0.45]);
  sph(starBodyG, STAR_LIGHT, 0.3, [0, 0.08, 0.14], [1, 1, 0.4]);

  // five tapered arms, each a pivot group so one arm can peel/lift
  const starArms: THREE.Group[] = [];
  for (let i = 0; i < 5; i++) {
    const armG = new THREE.Group();
    armG.rotation.z = Math.PI / 2 + (i * 2 * Math.PI) / 5;
    starBodyG.add(armG);
    cone(armG, STAR_ORANGE, 0.22, 0.95, [0.48, 0, 0], [0, 0, -Math.PI / 2]);
    const c = armG.children[armG.children.length - 1] as THREE.Mesh;
    c.scale.set(1, 1, 0.5);
    sph(armG, STAR_ORANGE, 0.17, [0.92, 0, 0], [1, 0.9, 0.5]);
    sph(armG, STAR_LIGHT, 0.08, [0.55, 0.1, 0.12], [1, 1, 0.5], 0.6);
    sph(armG, STAR_LIGHT, 0.08, [0.3, -0.08, 0.14], [1, 1, 0.5], 0.6);
    starArms.push(armG);
  }

  // face on the front (+z): two glossy eyes + a small mouth disc
  const eyeL = sph(starBodyG, "#241d1a", 0.075, [-0.14, 0.14, 0.2], [1, 1, 1], 0.25);
  const eyeR = sph(starBodyG, "#241d1a", 0.075, [0.14, 0.14, 0.2], [1, 1, 1], 0.25);
  sph(starBodyG, "#ffffff", 0.026, [-0.12, 0.17, 0.26], [1, 1, 1], 0.2);
  sph(starBodyG, "#ffffff", 0.026, [0.16, 0.17, 0.26], [1, 1, 1], 0.2);
  const starMouth = sph(starBodyG, STAR_DARK, 0.09, [0, -0.1, 0.19], [1, 0.7, 0.4], 0.6);

  return { root: starfish, refs: { starBodyG, starArms, starMouth, starEyeL: eyeL, starEyeR: eyeR } };
}

// ---------------------------------------------------------------- octopus
// Faces +x at ry=0 (eyes + mouth on the +x face); the story holds it at
// ry≈-3π/4 so it faces the starfish (left) and 3/4 toward the camera.
// Eight arms hang from the mantle rim, each a pivot group with a curl tip —
// the arms must read as EIGHT from the front.
function buildOctopus(): {
  root: THREE.Group;
  refs: Pick<BintangRefs, "octoBodyG" | "octoHeadG" | "octoMouthG"
    | "octoArms" | "octoArmTips" | "octoEyeL" | "octoEyeR">;
} {
  const octo = new THREE.Group();
  const octoBodyG = new THREE.Group();
  octo.add(octoBodyG);

  // mantle: big rounded dome + lighter belly patch + darker back cap
  sph(octoBodyG, OCTO_PURPLE, 0.85, [0, 0.55, 0], [1, 1.15, 0.95]);
  sph(octoBodyG, OCTO_LIGHT, 0.6, [0.15, 0.35, 0], [1, 1.05, 0.85], 0.7);
  sph(octoBodyG, OCTO_DARK, 0.55, [-0.25, 0.85, 0], [1, 0.9, 0.85]);
  // pale spots on the mantle dome
  sph(octoBodyG, OCTO_BELLY, 0.09, [0.35, 1.15, 0.45], [1, 1, 0.6], 0.5);
  sph(octoBodyG, OCTO_BELLY, 0.07, [0.5, 0.95, -0.35], [1, 1, 0.6], 0.5);
  sph(octoBodyG, OCTO_BELLY, 0.08, [-0.1, 1.3, -0.3], [1, 1, 0.6], 0.5);

  // head: front (+x) face of the mantle base, big glossy eyes
  const octoHeadG = new THREE.Group();
  octoHeadG.position.set(0.45, 0.05, 0);
  octoBodyG.add(octoHeadG);
  sph(octoHeadG, OCTO_PURPLE, 0.42, [0, 0, 0], [1.1, 0.95, 0.95]);
  sph(octoHeadG, OCTO_BELLY, 0.3, [0.1, -0.18, 0], [1.1, 0.6, 0.85], 0.7);
  const { eyeL, eyeR } = makeEyes(octoHeadG, 0.3, 0.16, 0.3, 0.09);
  // mouth: small dark opening under the eyes, scales with the mouth track
  const octoMouthG = new THREE.Group();
  octoMouthG.position.set(0.42, -0.22, 0);
  octoHeadG.add(octoMouthG);
  sph(octoMouthG, "#4a2a7a", 0.1, [0, 0, 0], [1.3, 0.45, 0.9], 0.6);

  // eight arms: pivots on a ring under the mantle rim, splayed outward.
  // Each arm = 3 tapering segments + a curl tip group; userData.a is the
  // radial angle so the story can tilt each arm toward its own direction.
  const octoArms: THREE.Group[] = [];
  const octoArmTips: THREE.Group[] = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const armG = new THREE.Group();
    armG.position.set(Math.cos(a) * 0.45, -0.12, Math.sin(a) * 0.45);
    armG.userData.a = a;
    armG.userData.phase = i * 0.8;
    octoBodyG.add(armG);
    // segments taper down, drifting slightly outward along the radial dir
    const ox = Math.cos(a), oz = Math.sin(a);
    sph(armG, OCTO_PURPLE, 0.17, [ox * 0.05, -0.22, oz * 0.05], [1, 1.2, 1]);
    sph(armG, OCTO_PURPLE, 0.14, [ox * 0.1, -0.48, oz * 0.1], [1, 1.2, 1]);
    sph(armG, OCTO_LIGHT, 0.11, [ox * 0.15, -0.7, oz * 0.15], [1, 1.2, 1]);
    // sucker dots on the camera side of the arm
    sph(armG, OCTO_BELLY, 0.045, [ox * 0.05, -0.35, 0.16], [1, 1, 0.5], 0.5);
    sph(armG, OCTO_BELLY, 0.04, [ox * 0.1, -0.6, 0.14], [1, 1, 0.5], 0.5);
    // curl tip
    const tipG = new THREE.Group();
    tipG.position.set(ox * 0.15, -0.78, oz * 0.15);
    tipG.userData.phase = i * 0.8 + 0.4;
    armG.add(tipG);
    sph(tipG, OCTO_DARK, 0.085, [0, -0.14, 0], [1, 1.3, 1]);
    octoArms.push(armG);
    octoArmTips.push(tipG);
  }

  return {
    root: octo,
    refs: { octoBodyG, octoHeadG, octoMouthG, octoArms, octoArmTips, octoEyeL: eyeL, octoEyeR: eyeR },
  };
}

// ---------------------------------------------------------------- world
export function buildWorld(scene: THREE.Scene): BintangRefs {
  const g = scene as unknown as THREE.Group;

  // sandy floor
  const sandG = new THREE.Group();
  sandG.position.y = -2.2;
  g.add(sandG);
  groundDisc(sandG, "#d9c08a");
  // coral reef mounds + grey rocks + shells on the sand
  const coralCols = ["#a86fd6", "#ff9a5c", "#f28ba8", "#c98af2"];
  [[-4.6, -1.4], [-3.2, -2.4], [-0.6, -2.6], [0.8, -2.2], [4.6, -2.2], [5.4, -1.2], [-5.4, -2.0]].forEach(([x, z], i) => {
    sph(sandG, coralCols[i % coralCols.length], 0.5, [x, 0.2, z], [1, 0.7, 1]);
    sph(sandG, coralCols[(i + 1) % coralCols.length], 0.35, [x + 0.5, 0.15, z + 0.3], [1, 0.7, 1]);
  });
  [[-3.8, -0.9], [1.6, -1.6], [-1.8, -1.2]].forEach(([x, z]) => {
    sph(sandG, "#9a9a92", 0.55, [x, 0.15, z], [1.3, 0.6, 1]);
  });
  [[-1.0, -1.0], [0.9, -1.3], [-3.0, -1.5]].forEach(([x, z]) => {
    sph(sandG, "#f2e8d5", 0.16, [x, 0.08, z], [1.3, 0.5, 1], 0.7);
  });

  // ---- the coral rock (karang): the starfish's perch, centre-left ----
  // Big rounded mound; its front face (z≈0.5) is where the starfish sticks.
  const rockG = new THREE.Group();
  rockG.position.set(-2.2, -2.2, -0.3);
  g.add(rockG);
  // NOTE (ronde QC 1): the rock was too tall — its crest buried the starfish.
  // Now a low, wide mound: crest at y≈-0.25, so the starfish (centre y 0.1,
  // plane z 1.0) sits fully IN FRONT of the upper front face.
  sph(rockG, ROCK, 1.5, [0, 0.75, 0], [1.3, 0.8, 0.9]);
  sph(rockG, ROCK_DARK, 1.0, [-0.7, 0.5, -0.2], [1.2, 0.7, 0.9]);
  sph(rockG, ROCK_LIGHT, 0.8, [0.7, 0.9, 0.1], [1.1, 0.7, 0.9]);
  sph(rockG, ROCK_LIGHT, 0.55, [-0.2, 1.45, 0.1], [1.2, 0.6, 1]);
  // coral spikes crowning the rock (tips stay below the starfish centre)
  cone(rockG, "#e87a4e", 0.22, 0.7, [0.9, 1.75, 0.1]);
  cone(rockG, "#c65a8a", 0.18, 0.55, [0.4, 1.7, -0.2]);
  cone(rockG, "#f2a541", 0.16, 0.5, [-0.6, 1.6, 0.2]);
  // the crevice: a dark hollow on the front face where the starfish
  // nestles in the closing (line 5); pushed out to the face surface
  const rockCrevice = sph(rockG, "#7a3d1e", 0.42, [0.1, 1.05, 1.2], [1.1, 1.25, 0.5], 0.9);
  rockCrevice.castShadow = false;

  // tall coral spikes mid-frame (between the two friends) so the lower
  // band of the tall frame is not empty sand
  cone(sandG, "#e87a4e", 0.22, 1.1, [0.6, 0.55, -2.4]);
  cone(sandG, "#c65a8a", 0.18, 0.9, [1.0, 0.45, -2.2]);
  cone(sandG, "#f2a541", 0.16, 0.8, [0.2, 0.4, -2.5]);
  sph(sandG, "#8a6f5c", 0.5, [0.6, 0.12, -2.3], [1.6, 0.5, 1.1]);

  // smaller rock under the octopus, right side
  sph(sandG, ROCK_DARK, 0.85, [2.7, 0.35, -0.6], [1.3, 0.75, 1.1]);
  sph(sandG, ROCK, 0.5, [3.2, 0.4, -0.2], [1, 0.6, 1]);
  sph(sandG, "#b388e6", 0.4, [2.2, 0.3, -0.9], [1, 0.6, 1]);

  // seaweed: left edge + right edge + a pair behind the rock (never
  // occluding the starfish)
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
    seaweed.push(mkBlade(-4.9 + (b % 2) * 0.5, -1.5 + Math.floor(b / 2) * 0.9, 1.7 + (b % 3) * 0.4, b % 2 === 0 ? "#2e8b57" : "#3aa76d", b * 0.9));
  }
  for (let b = 0; b < 4; b++) {
    seaweed.push(mkBlade(4.5 + (b % 2) * 0.5, -1.4 + Math.floor(b / 2) * 0.9, 1.6 + (b % 3) * 0.4, b % 2 === 0 ? "#2e8b57" : "#3aa76d", 4.0 + b * 0.9));
  }
  seaweed.push(mkBlade(-3.9, -1.9, 1.9, "#2e8b57", 8.0));
  seaweed.push(mkBlade(-0.7, -2.3, 1.5, "#3aa76d", 8.9));
  seaweed.push(mkBlade(1.4, -2.4, 1.4, "#2e8b57", 9.8));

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

  // ---- the wave surface (ombak): rolling band across the top of frame ----
  const waveG = new THREE.Group();
  waveG.position.set(0, 5.1, -0.5);
  g.add(waveG);
  const waveBalls: THREE.Group[] = [];
  for (let i = 0; i < 9; i++) {
    const ball = new THREE.Group();
    ball.position.set(-6.4 + i * 1.6, Math.sin(i * 1.3) * 0.25, Math.sin(i * 2.1) * 0.3);
    ball.userData.phase = i * 1.3;
    waveG.add(ball);
    sphT(ball, "#cfeeff", 1.05, 0.55, [0, 0, 0], [1.45, 0.38, 1]);
    sphT(ball, "#ffffff", 0.55, 0.7, [0.3, 0.22, 0.1], [1.3, 0.4, 1]);
    waveBalls.push(ball);
  }

  // ambient bubbles rising (loop)
  const bubblesG = new THREE.Group();
  g.add(bubblesG);
  for (let i = 0; i < 12; i++) {
    sphT(bubblesG, "#dff2ff", 0.09, 0.6, [0, 0, 0]);
  }

  // bubble burst: scattered by the big wave hitting the starfish (line 2)
  const burstG = new THREE.Group();
  burstG.visible = false;
  g.add(burstG);
  for (let i = 0; i < 10; i++) {
    sphT(burstG, "#e8f7ff", 0.11, 0.8, [0, 0, 0]);
  }

  // plankton particles drifting with the current
  const planktonG = new THREE.Group();
  g.add(planktonG);
  for (let i = 0; i < 14; i++) {
    sphT(planktonG, "#eaf7ff", 0.05, 0.55, [0, 0, 0]);
  }

  // closing sparkles around the two friends at the rock
  const sparkles = makeSparkles(g, [
    [-2.9, 0.7, 0.9], [-1.5, 1.0, 0.9], [-2.2, -0.3, 1.0],
    [-1.1, 0.4, 1.0], [-0.3, 0.9, 0.9], [-0.8, -0.7, 1.0],
    [-2.6, -1.0, 0.9],
  ], 1.2);

  const starfish = buildStarfish();
  starfish.root.position.set(-2.2, 0.1, 1.0);
  starfish.root.scale.setScalar(1.25);
  g.add(starfish.root);
  const octo = buildOctopus();
  octo.root.scale.setScalar(1.15);
  g.add(octo.root);

  return {
    starfish: starfish.root, ...starfish.refs,
    octo: octo.root, ...octo.refs,
    rockG, rockCrevice,
    waveG, waveBalls,
    bubblesG, burstG, planktonG, seaweed, rays, sparkles,
  };
}
