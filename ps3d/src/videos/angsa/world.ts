import * as THREE from "three";
import {
  smat, smatT, sph, sphT, cone, cyl, rng,
  groundDisc, makeTree, makeBush, makeGrassTufts,
  makeSparkles, makeEyes,
} from "../../shared/kit";

export interface AngsaRefs {
  swan: THREE.Group; swanBodyG: THREE.Group; swanNeckG: THREE.Group;
  swanHeadG: THREE.Group; swanBeakLowG: THREE.Group;
  swanWingL: THREE.Group; swanWingR: THREE.Group;
  swanTailG: THREE.Group; swanLegL: THREE.Group; swanLegR: THREE.Group;
  swanEyeL: THREE.Mesh; swanEyeR: THREE.Mesh;
  owl: THREE.Group; owlBodyG: THREE.Group; owlHeadG: THREE.Group;
  owlBeakLowG: THREE.Group; owlWingL: THREE.Group; owlWingR: THREE.Group;
  owlTailG: THREE.Group; owlFootL: THREE.Group; owlFootR: THREE.Group;
  owlEyeL: THREE.Mesh; owlEyeR: THREE.Mesh; owlTuftL: THREE.Group; owlTuftR: THREE.Group;
  moonG: THREE.Group; moonGlow: THREE.Mesh; stars: THREE.Group;
  clouds: THREE.Group[]; bushes: THREE.Group[];
  sparkles: THREE.Group; ground: THREE.Mesh;
}

const WHITE = "#ffffff";
const WHITE_SOFT = "#fdf3dc";
const SWAN_ORANGE = "#f28c1e";
const BEAK_ORANGE = "#e87e1a";
const OWL_BROWN = "#7a5230";
const OWL_DARK = "#5d3d22";
const OWL_CREAM = "#e8d5b0";
const OWL_AMBER = "#f2a93b";

// ---------------------------------------------------------------- angsa
// Pola buildSwan yang sama dengan camar (leher-S panjang satu kolom
// menerus, paruh oranye + knob hitam, sayap lebar) — angsa putih terbaca
// jelas di langit senja.
function buildSwan(): {
  root: THREE.Group;
  refs: Pick<AngsaRefs, "swanBodyG" | "swanNeckG" | "swanHeadG" | "swanBeakLowG"
    | "swanWingL" | "swanWingR" | "swanTailG" | "swanLegL" | "swanLegR"
    | "swanEyeL" | "swanEyeR">;
} {
  const swan = new THREE.Group();
  const swanBodyG = new THREE.Group();
  swanBodyG.position.set(0, 0, 0);
  swan.add(swanBodyG);

  // body: big elegant white ellipsoid + soft cream belly
  sph(swanBodyG, WHITE, 0.62, [0, 0, 0], [1.5, 0.95, 0.85]);
  sph(swanBodyG, WHITE_SOFT, 0.48, [0.08, -0.2, 0], [1.3, 0.75, 0.78]);

  // neck: LONG, S-curved — a tapered cylinder core so the neck reads as
  // ONE continuous column (never separate beads), with soft joint spheres
  const swanNeckG = new THREE.Group();
  swanNeckG.position.set(0.55, 0.25, 0);
  swanBodyG.add(swanNeckG);
  sph(swanNeckG, WHITE, 0.22, [0.02, 0.15, 0], [1, 1.3, 0.9]);
  cyl(swanNeckG, WHITE, 0.14, 0.19, 1.5, [0.22, 0.9, 0], [0, 0, -0.18]);
  sph(swanNeckG, WHITE, 0.17, [0.38, 1.35, 0], [1, 1.4, 0.9]);

  // head at the top of the long neck
  const swanHeadG = new THREE.Group();
  swanHeadG.position.set(0.48, 1.68, 0);
  swanNeckG.add(swanHeadG);
  sph(swanHeadG, WHITE, 0.3, [0, 0, 0]);
  const { eyeL, eyeR } = makeEyes(swanHeadG, 0.17, 0.1, 0.17, 0.05);
  // orange beak with a small black knob at the base (swan's signature)
  sph(swanHeadG, "#1c1a18", 0.07, [0.2, 0.1, 0], [1, 0.9, 0.9], 0.5);
  cone(swanHeadG, SWAN_ORANGE, 0.09, 0.55, [0.44, -0.02, 0], [0, 0, -Math.PI / 2]);
  const upper = swanHeadG.children[swanHeadG.children.length - 1] as THREE.Mesh;
  upper.scale.set(1, 1, 0.45);
  // lower beak (pivot at the beak base, rotates down to speak)
  const swanBeakLowG = new THREE.Group();
  swanBeakLowG.position.set(0.16, -0.12, 0);
  swanHeadG.add(swanBeakLowG);
  cone(swanBeakLowG, "#c96a12", 0.07, 0.45, [0.22, 0, 0], [0, 0, -Math.PI / 2]);
  const low = swanBeakLowG.children[swanBeakLowG.children.length - 1] as THREE.Mesh;
  low.scale.set(1, 1, 0.45);

  // wings: broad white ellipsoids with a soft cream edge, pivot at shoulder
  const mkWing = (z: number) => {
    const g = new THREE.Group();
    g.position.set(0, 0.22, z);
    swanBodyG.add(g);
    sph(g, WHITE, 0.55, [-0.05, 0, z > 0 ? 0.28 : -0.28], [1.5, 0.3, 0.55]);
    sph(g, WHITE_SOFT, 0.32, [-0.55, -0.02, z > 0 ? 0.32 : -0.32], [1.2, 0.26, 0.5]);
    return g;
  };
  const swanWingL = mkWing(0.45);
  const swanWingR = mkWing(-0.45);

  // tail: short white wedge pointing up at the back
  const swanTailG = new THREE.Group();
  swanTailG.position.set(-0.85, 0.15, 0);
  swanBodyG.add(swanTailG);
  cone(swanTailG, WHITE, 0.18, 0.5, [-0.15, 0.12, 0], [0, 0, Math.PI / 2 + 0.5]);

  // legs: orange, tucked forward under the body while flying
  const mkLeg = (z: number) => {
    const g = new THREE.Group();
    g.position.set(0.1, -0.35, z);
    swanBodyG.add(g);
    cyl(g, BEAK_ORANGE, 0.045, 0.04, 0.35, [0, -0.17, 0]);
    sph(g, BEAK_ORANGE, 0.06, [0.04, -0.35, 0], [1.5, 0.4, 1.2]);
    return g;
  };
  const swanLegL = mkLeg(0.18);
  const swanLegR = mkLeg(-0.18);

  return {
    root: swan,
    refs: {
      swanBodyG, swanNeckG, swanHeadG, swanBeakLowG,
      swanWingL, swanWingR, swanTailG,
      swanLegL, swanLegR,
      swanEyeL: eyeL, swanEyeR: eyeR,
    },
  };
}

// ---------------------------------------------------------------- burung hantu
// Burung hantu cokelat: badan bulat, kepala besar menyatu, jambul telinga,
// cakram wajah krem, mata ambar besar, paruh kecil — menghadap +x pada ry=0.
function buildOwl(): {
  root: THREE.Group;
  refs: Pick<AngsaRefs, "owlBodyG" | "owlHeadG" | "owlBeakLowG"
    | "owlWingL" | "owlWingR" | "owlTailG" | "owlFootL" | "owlFootR"
    | "owlEyeL" | "owlEyeR" | "owlTuftL" | "owlTuftR">;
} {
  const owl = new THREE.Group();
  const owlBodyG = new THREE.Group();
  owlBodyG.position.set(0, 0, 0);
  owl.add(owlBodyG);

  // body: round brown ellipsoid + cream belly patch
  sph(owlBodyG, OWL_BROWN, 0.55, [0, 0, 0], [1, 1.15, 0.9]);
  sph(owlBodyG, OWL_CREAM, 0.38, [0.18, -0.15, 0], [0.9, 1, 0.75], 0.85);
  // speckles on the belly: tiny darker dots so the plumage reads
  sph(owlBodyG, OWL_DARK, 0.05, [0.42, -0.05, 0.18], [1, 1, 0.6], 0.7);
  sph(owlBodyG, OWL_DARK, 0.05, [0.42, -0.28, -0.12], [1, 1, 0.6], 0.7);
  sph(owlBodyG, OWL_DARK, 0.045, [0.38, 0.12, -0.2], [1, 1, 0.6], 0.7);

  // head: big round head on top of the body
  const owlHeadG = new THREE.Group();
  owlHeadG.position.set(0.12, 0.62, 0);
  owlBodyG.add(owlHeadG);
  sph(owlHeadG, OWL_BROWN, 0.44, [0, 0, 0]);
  sph(owlHeadG, OWL_DARK, 0.3, [-0.18, 0.18, 0], [1, 0.85, 0.9]);
  // facial discs: cream rings framing the eyes
  sph(owlHeadG, OWL_CREAM, 0.2, [0.26, 0.06, 0.17], [0.5, 1, 1], 0.85);
  sph(owlHeadG, OWL_CREAM, 0.2, [0.26, 0.06, -0.17], [0.5, 1, 1], 0.85);
  // amber eye rings behind the dark pupils
  sph(owlHeadG, OWL_AMBER, 0.11, [0.32, 0.08, 0.19], [0.4, 1, 1], 0.4);
  sph(owlHeadG, OWL_AMBER, 0.11, [0.32, 0.08, -0.19], [0.4, 1, 1], 0.4);
  const { eyeL, eyeR } = makeEyes(owlHeadG, 0.36, 0.08, 0.2, 0.075, "#1c1410");
  // ear tufts: small cones on the head top, pivots at the base so they
  // can flick (follow-through) in the story
  const mkTuft = (z: number) => {
    const g = new THREE.Group();
    g.position.set(-0.08, 0.36, z);
    owlHeadG.add(g);
    cone(g, OWL_DARK, 0.09, 0.32, [0, 0.14, 0], [0, 0, 0.25]);
    return g;
  };
  const owlTuftL = mkTuft(0.26);
  const owlTuftR = mkTuft(-0.26);
  // beak: small hooked orange cone
  cone(owlHeadG, "#e87e1a", 0.07, 0.28, [0.46, -0.06, 0], [0, 0, -Math.PI / 2]);
  const upper = owlHeadG.children[owlHeadG.children.length - 1] as THREE.Mesh;
  upper.scale.set(1, 1, 0.6);
  // lower beak (pivot at the beak base, rotates down to speak)
  const owlBeakLowG = new THREE.Group();
  owlBeakLowG.position.set(0.38, -0.14, 0);
  owlHeadG.add(owlBeakLowG);
  cone(owlBeakLowG, "#c96a12", 0.05, 0.2, [0.08, 0, 0], [0, 0, -Math.PI / 2]);
  const low = owlBeakLowG.children[owlBeakLowG.children.length - 1] as THREE.Mesh;
  low.scale.set(1, 1, 0.55);

  // wings: broad rounded brown ellipsoids, pivot at shoulder; lighter
  // scallop patches so the wing reads separate from the body
  const mkWing = (z: number) => {
    const g = new THREE.Group();
    g.position.set(0, 0.12, z);
    owlBodyG.add(g);
    sph(g, OWL_BROWN, 0.4, [-0.02, -0.05, z > 0 ? 0.16 : -0.16], [1.15, 1.05, 0.28]);
    sph(g, OWL_DARK, 0.22, [-0.1, -0.12, z > 0 ? 0.26 : -0.26], [1.1, 1, 0.3]);
    sph(g, OWL_CREAM, 0.09, [0.18, -0.18, z > 0 ? 0.3 : -0.3], [1, 0.6, 0.5], 0.7);
    return g;
  };
  const owlWingL = mkWing(0.45);
  const owlWingR = mkWing(-0.45);

  // tail: short fanned brown wedge
  const owlTailG = new THREE.Group();
  owlTailG.position.set(-0.5, -0.1, 0);
  owlBodyG.add(owlTailG);
  cone(owlTailG, OWL_DARK, 0.18, 0.5, [-0.2, -0.05, 0], [0, 0, Math.PI / 2 + 0.3]);
  const tail = owlTailG.children[owlTailG.children.length - 1] as THREE.Mesh;
  tail.scale.set(1, 1, 0.5);
  sph(owlTailG, OWL_BROWN, 0.12, [-0.32, 0.02, 0.1], [1.2, 0.8, 0.5]);
  sph(owlTailG, OWL_BROWN, 0.12, [-0.32, 0.02, -0.1], [1.2, 0.8, 0.5]);

  // feet: small talons tucked under the body while flying
  const mkFoot = (z: number) => {
    const g = new THREE.Group();
    g.position.set(0.05, -0.55, z);
    owlBodyG.add(g);
    cyl(g, "#e8a34d", 0.04, 0.045, 0.18, [0, -0.06, 0]);
    sph(g, "#e8a34d", 0.07, [0.05, -0.15, 0], [1.4, 0.4, 1]);
    return g;
  };
  const owlFootL = mkFoot(0.18);
  const owlFootR = mkFoot(-0.18);

  return {
    root: owl,
    refs: {
      owlBodyG, owlHeadG, owlBeakLowG,
      owlWingL, owlWingR, owlTailG, owlFootL, owlFootR,
      owlEyeL: eyeL, owlEyeR: eyeR, owlTuftL, owlTuftR,
    },
  };
}

// ---------------------------------------------------------------- world
export function buildWorld(scene: THREE.Scene): AngsaRefs {
  const g = scene as unknown as THREE.Group;

  // dusk ground far below the flight plane (y = 0): dark meadow + hills
  const ground = groundDisc(g, "#37452f");
  makeGrassTufts(g, 36, 31, -7, 7, -3, 3, "#3a5a34", "#466b3e");
  // (Semak dihapus ronde 4: semak di mana pun di dekat bidang terbang
  // terbaca sebagai blob gelap di tepi bawah bingkai. Padang cukup
  // bertekstur lewat rumput + pepohonan siluet horizon.)
  const bushes: THREE.Group[] = [];
  const hills: [number, number, number, string][] = [
    [-22, -26, 20, "#3a2f4d"], [8, -28, 24, "#332a44"], [30, -24, 18, "#40334f"],
  ];
  hills.forEach(([x, z, rad, c]) => {
    const h = sph(g, c, rad, [x, -rad * 0.86, z], [1, 0.5, 1], 1);
    h.castShadow = false;
  });
  // dark tree silhouettes on the horizon
  makeTree(g, -9.5, -6.5, 1.2, "#3a2a1e", ["#24401f", "#1e351b", "#2c4a26"]);
  makeTree(g, 9.5, -7.5, 1.3, "#3a2a1e", ["#1e351b", "#24401f", "#2c4a26"]);
  makeTree(g, -13, -8, 1.0, "#3a2a1e", ["#24401f", "#1e351b", "#2c4a26"]);

  // ---- bulan sabit di kejauhan kanan atas (5.6, 8.6, -19) ----
  // Bentuk sabit dari Shape: busur luar + busur dalam yang memotong,
  // diekstrusi tipis menghadap kamera (+z) — terbaca sebagai sabit,
  // bukan piringan penuh.
  const moonG = new THREE.Group();
  moonG.position.set(5.6, 8.6, -19);
  g.add(moonG);
  const moonShape = new THREE.Shape();
  moonShape.absarc(0, 0, 1.5, -Math.PI * 0.42, Math.PI * 0.58, false);
  moonShape.absarc(0.62, 0.28, 1.28, Math.PI * 0.58, -Math.PI * 0.42, true);
  const moonGeo = new THREE.ExtrudeGeometry(moonShape, { depth: 0.12, bevelEnabled: false });
  const moon = new THREE.Mesh(moonGeo, new THREE.MeshBasicMaterial({ color: "#ffe9a8" }));
  moon.scale.setScalar(1.25);
  moonG.add(moon);
  // glow halo di belakang sabit (kecil, redup, SELALU di belakang sabit
  // supaya tidak menutupi bentuk sabit — bola dipipihkan dan digeser -z)
  const moonGlow = sphT(moonG, "#ffe9a8", 1.7, 0.07, [0.1, 0, -1.2], [1, 1, 0.3]);
  moonGlow.castShadow = false;

  // ---- bintang: bola kecil putih, berkelip lewat skala (di story) ----
  const stars = new THREE.Group();
  g.add(stars);
  const sr = rng(77);
  for (let i = 0; i < 26; i++) {
    const x = -16 + sr() * 32;
    const y = 5.5 + sr() * 6.5;
    const z = -16 - sr() * 8;
    const s = new THREE.Mesh(
      new THREE.SphereGeometry(0.07 + sr() * 0.06, 12, 8),
      new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? "#fff7c0" : "#ffffff" }),
    );
    s.position.set(x, y, z);
    s.userData.phase = sr() * Math.PI * 2;
    stars.add(s);
  }

  // ---- awan tipis senja: gumpalan pipih warna lavendel, bergerak pelan ----
  // Dijauhkan dari jalur terbang burung (y 6.5–7.5 di naskah = di ATAS
  // burung) dan dari bulan — jangan menutupi tokoh atau sabit.
  const clouds: THREE.Group[] = [];
  const cloudSpots: [number, number, number, number][] = [
    [-12, 7.6, -16, 1.4], [-7, 8.4, -18, 1.5], [13, 7.8, -16, 1.1], [-19, 7.4, -17, 1.2],
  ];
  cloudSpots.forEach(([x, y, z, s]) => {
    const cg = new THREE.Group();
    cg.position.set(x, y, z);
    cg.scale.setScalar(s);
    g.add(cg);
    cg.userData.baseX = x;
    const cm = smatT("#c9a8d8", 0.5, 1);
    [[0, 0, 0, 1.15], [1.0, -0.12, 0.2, 0.85], [-1.0, -0.1, -0.15, 0.9], [0.35, 0.32, -0.3, 0.75], [-0.45, 0.26, 0.3, 0.7]]
      .forEach(([cx, cy, cz, cr]) => {
        const m = new THREE.Mesh(new THREE.SphereGeometry(cr, 24, 18), cm);
        m.position.set(cx, cy, cz);
        m.scale.set(1.25, 0.5, 1);
        cg.add(m);
      });
    clouds.push(cg);
  });

  // sparkles: kilau penutup (line 5), di sekitar kedua burung di posisi akhir
  const sparkles = makeSparkles(g, [
    [1.2, 5.6, 0.4], [2.2, 5.9, 0.3], [3.2, 5.5, 0.4],
    [1.7, 5.2, 0.6], [2.7, 6.1, 0.5], [0.9, 5.2, 0.3],
  ], 1.0);

  const swan = buildSwan();
  swan.root.scale.setScalar(1.15);
  g.add(swan.root);
  const owl = buildOwl();
  owl.root.scale.setScalar(1.1);
  g.add(owl.root);

  return {
    swan: swan.root, ...swan.refs,
    owl: owl.root, ...owl.refs,
    moonG, moonGlow, stars,
    clouds, bushes, sparkles, ground,
  };
}
