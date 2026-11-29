import * as THREE from "three";
import {
  sph, sphT, cone, cyl,
  groundDisc, makeSparkles, makeEyes, makeClouds, rng,
} from "../../shared/kit";

export interface PenguinRefs {
  penguin: THREE.Group; penguinBodyG: THREE.Group; penguinHeadG: THREE.Group;
  penguinJawG: THREE.Group; penguinFlipL: THREE.Group; penguinFlipR: THREE.Group;
  penguinEyeL: THREE.Mesh; penguinEyeR: THREE.Mesh;
  sealion: THREE.Group; sealionBodyG: THREE.Group; sealionHeadG: THREE.Group;
  sealionJawG: THREE.Group; sealionFlipL: THREE.Group; sealionFlipR: THREE.Group;
  sealionTailG: THREE.Group; sealionWhiskL: THREE.Group; sealionWhiskR: THREE.Group;
  sealionEyeL: THREE.Mesh; sealionEyeR: THREE.Mesh;
  seagull: THREE.Group; seagullBodyG: THREE.Group; seagullHeadG: THREE.Group;
  seagullJawG: THREE.Group; seagullWingL: THREE.Group; seagullWingR: THREE.Group;
  seagullTailG: THREE.Group;
  seagullEyeL: THREE.Mesh; seagullEyeR: THREE.Mesh;
  ballG: THREE.Group; ballMesh: THREE.Mesh; ballGlint: THREE.Mesh;
  crackG: THREE.Group; rockG: THREE.Group; colonyG: THREE.Group;
  snowG: THREE.Group; seaG: THREE.Group; clouds: THREE.Group[];
  sparkles: THREE.Group; sunMesh: THREE.Mesh;
}

const PENG_BLACK = "#23262e";
const PENG_WHITE = "#f4f7f8";
const PENG_ORANGE = "#f08a1d";
const SEAL_BROWN = "#8a7a68";
const SEAL_DARK = "#6e5f4e";
const SEAL_CREAM = "#d9c8a8";
const GULL_WHITE = "#f7f9fa";
const GULL_GREY = "#9aa7b0";
const GULL_YELLOW = "#f2c14e";

// ---------------------------------------------------------------- Pipi (penguin kecil)
function buildPenguin(): {
  root: THREE.Group;
  refs: Pick<PenguinRefs, "penguinBodyG" | "penguinHeadG" | "penguinJawG" | "penguinFlipL" | "penguinFlipR" | "penguinEyeL" | "penguinEyeR">;
} {
  const penguin = new THREE.Group();
  const penguinBodyG = new THREE.Group();
  penguinBodyG.position.set(0, 0.55, 0);
  penguin.add(penguinBodyG);

  // badan hitam membulat, perut putih di depan (+x)
  sph(penguinBodyG, PENG_BLACK, 0.42, [0, 0, 0], [1.0, 1.2, 0.92]);
  sph(penguinBodyG, PENG_WHITE, 0.34, [0.1, -0.08, 0], [0.85, 1.05, 0.8]);
  sph(penguinBodyG, PENG_BLACK, 0.3, [-0.12, 0.28, 0], [0.9, 0.9, 0.85]);

  // kepala + pipi putih + paruh oranye
  const penguinHeadG = new THREE.Group();
  penguinHeadG.position.set(0.08, 0.5, 0);
  penguinBodyG.add(penguinHeadG);
  sph(penguinHeadG, PENG_BLACK, 0.3, [0, 0, 0], [1.0, 1.0, 0.95]);
  sph(penguinHeadG, PENG_WHITE, 0.16, [0.16, -0.02, 0.14], [1.0, 1.1, 0.7]);
  sph(penguinHeadG, PENG_WHITE, 0.16, [0.16, -0.02, -0.14], [1.0, 1.1, 0.7]);
  // paruh atas (kerucut oranye menghadap +x)
  cone(penguinHeadG, PENG_ORANGE, 0.09, 0.3, [0.4, -0.02, 0], [0, 0, -Math.PI / 2]);
  const { eyeL, eyeR } = makeEyes(penguinHeadG, 0.18, 0.12, 0.2, 0.075);
  // rahang bawah (paruh bawah, bicara)
  const penguinJawG = new THREE.Group();
  penguinJawG.position.set(0.32, -0.14, 0);
  penguinHeadG.add(penguinJawG);
  sph(penguinJawG, PENG_ORANGE, 0.07, [0.08, -0.02, 0], [1.6, 0.5, 0.8]);

  // sirip (flipper): pivot di bahu, mengepak follow-through
  const makeFlipper = (z: number) => {
    const g = new THREE.Group();
    g.position.set(-0.05, 0.1, z);
    g.rotation.x = z > 0 ? 0.5 : -0.5;
    penguinBodyG.add(g);
    sph(g, PENG_BLACK, 0.2, [0, -0.32, 0], [0.55, 1.9, 0.4]);
    return g;
  };
  const penguinFlipL = makeFlipper(0.38);
  const penguinFlipR = makeFlipper(-0.38);

  // kaki oranye kecil
  sph(penguinBodyG, PENG_ORANGE, 0.11, [0.18, -0.52, 0.16], [1.4, 0.5, 0.9], 0.6);
  sph(penguinBodyG, PENG_ORANGE, 0.11, [0.18, -0.52, -0.16], [1.4, 0.5, 0.9], 0.6);

  return { root: penguin, refs: { penguinBodyG, penguinHeadG, penguinJawG, penguinFlipL, penguinFlipR, penguinEyeL: eyeL, penguinEyeR: eyeR } };
}

// ---------------------------------------------------------------- Selo (anjing laut)
function buildSealion(): {
  root: THREE.Group;
  refs: Pick<PenguinRefs, "sealionBodyG" | "sealionHeadG" | "sealionJawG" | "sealionFlipL" | "sealionFlipR" | "sealionTailG" | "sealionWhiskL" | "sealionWhiskR" | "sealionEyeL" | "sealionEyeR">;
} {
  const sealion = new THREE.Group();
  const sealionBodyG = new THREE.Group();
  sealionBodyG.position.set(0, 0.42, 0);
  sealion.add(sealionBodyG);

  // badan memanjang halus, perut krem di bawah/depan
  sph(sealionBodyG, SEAL_BROWN, 0.5, [0, 0, 0], [1.9, 0.78, 0.82]);
  sph(sealionBodyG, SEAL_CREAM, 0.42, [0.15, -0.18, 0], [1.7, 0.6, 0.7]);
  sph(sealionBodyG, SEAL_DARK, 0.35, [-0.55, 0.08, 0], [1.3, 0.75, 0.8]);

  // kepala + moncong + hidung gelap
  const sealionHeadG = new THREE.Group();
  sealionHeadG.position.set(0.92, 0.12, 0);
  sealionBodyG.add(sealionHeadG);
  sph(sealionHeadG, SEAL_BROWN, 0.32, [0, 0, 0], [1.05, 0.95, 0.9]);
  sph(sealionHeadG, SEAL_CREAM, 0.2, [0.22, -0.08, 0], [1.2, 0.75, 0.9]);
  sph(sealionHeadG, "#3a2a26", 0.07, [0.44, 0.0, 0], [1, 0.85, 0.9], 0.5);
  const { eyeL, eyeR } = makeEyes(sealionHeadG, 0.18, 0.12, 0.2, 0.062);
  // rahang bawah (moncong bawah, bicara)
  const sealionJawG = new THREE.Group();
  sealionJawG.position.set(0.24, -0.2, 0);
  sealionHeadG.add(sealionJawG);
  sph(sealionJawG, SEAL_CREAM, 0.13, [0.06, -0.02, 0], [1.4, 0.45, 0.85]);

  // kumis panjang: 3 helai tipis per sisi, pivot di moncong (follow-through)
  const makeWhiskers = (z: number) => {
    const g = new THREE.Group();
    g.position.set(0.34, -0.04, z);
    sealionHeadG.add(g);
    [[0.1, 0.12], [0.02, 0.0], [-0.08, -0.1]].forEach(([dy, dz]) => {
      cyl(g, "#efe6d0", 0.012, 0.012, 0.5, [0.22, dy, dz + (z > 0 ? 0.06 : -0.06)], [0, 0, z > 0 ? -1.15 : -1.15]);
    });
    return g;
  };
  const sealionWhiskL = makeWhiskers(0.14);
  const sealionWhiskR = makeWhiskers(-0.14);

  // sirip depan: pipih di sisi badan dekat kepala
  const makeFlipper = (z: number) => {
    const g = new THREE.Group();
    g.position.set(0.55, -0.18, z);
    g.rotation.x = z > 0 ? 0.35 : -0.35;
    sealionBodyG.add(g);
    sph(g, SEAL_DARK, 0.2, [0, -0.22, 0], [1.1, 1.5, 0.35]);
    return g;
  };
  const sealionFlipL = makeFlipper(0.34);
  const sealionFlipR = makeFlipper(-0.34);

  // ekor: meruncing ke belakang, ujung bercabang dua (sirip ekor)
  const sealionTailG = new THREE.Group();
  sealionTailG.position.set(-0.9, -0.02, 0);
  sealionBodyG.add(sealionTailG);
  sph(sealionTailG, SEAL_BROWN, 0.26, [-0.2, 0, 0], [1.5, 0.7, 0.7]);
  sph(sealionTailG, SEAL_DARK, 0.16, [-0.55, 0, 0.14], [1.6, 0.5, 0.5]);
  sph(sealionTailG, SEAL_DARK, 0.16, [-0.55, 0, -0.14], [1.6, 0.5, 0.5]);

  return { root: sealion, refs: { sealionBodyG, sealionHeadG, sealionJawG, sealionFlipL, sealionFlipR, sealionTailG, sealionWhiskL, sealionWhiskR, sealionEyeL: eyeL, sealionEyeR: eyeR } };
}

// ---------------------------------------------------------------- Kira (camar)
function buildSeagull(): {
  root: THREE.Group;
  refs: Pick<PenguinRefs, "seagullBodyG" | "seagullHeadG" | "seagullJawG" | "seagullWingL" | "seagullWingR" | "seagullTailG" | "seagullEyeL" | "seagullEyeR">;
} {
  const gull = new THREE.Group();
  const seagullBodyG = new THREE.Group();
  seagullBodyG.position.set(0, 0, 0);
  gull.add(seagullBodyG);

  // badan putih, punggung abu-abu
  sph(seagullBodyG, GULL_WHITE, 0.34, [0, 0, 0], [1.35, 0.85, 0.85]);
  sph(seagullBodyG, GULL_GREY, 0.28, [-0.08, 0.14, 0], [1.25, 0.6, 0.8]);
  sph(seagullBodyG, GULL_WHITE, 0.24, [0.14, -0.14, 0], [1.1, 0.7, 0.75]);

  // kepala + paruh kuning
  const seagullHeadG = new THREE.Group();
  seagullHeadG.position.set(0.42, 0.14, 0);
  seagullBodyG.add(seagullHeadG);
  sph(seagullHeadG, GULL_WHITE, 0.22, [0, 0, 0], [1.05, 1, 0.95]);
  cone(seagullHeadG, GULL_YELLOW, 0.07, 0.26, [0.3, -0.02, 0], [0, 0, -Math.PI / 2]);
  sph(seagullHeadG, "#e86a3a", 0.035, [0.4, -0.04, 0], [1, 1, 1], 0.5);
  const { eyeL, eyeR } = makeEyes(seagullHeadG, 0.12, 0.08, 0.14, 0.05);
  // rahang bawah (paruh bawah, bicara)
  const seagullJawG = new THREE.Group();
  seagullJawG.position.set(0.24, -0.12, 0);
  seagullHeadG.add(seagullJawG);
  sph(seagullJawG, GULL_YELLOW, 0.06, [0.06, -0.02, 0], [1.5, 0.45, 0.7]);

  // sayap lebar: pivot di bahu, mengepak (follow-through)
  const makeWing = (z: number) => {
    const g = new THREE.Group();
    g.position.set(-0.05, 0.12, z);
    seagullBodyG.add(g);
    sph(g, GULL_GREY, 0.3, [0, 0, z > 0 ? 0.55 : -0.55], [1.5, 0.28, 1.0]);
    sph(g, GULL_WHITE, 0.2, [0.05, -0.02, z > 0 ? 0.95 : -0.95], [1.3, 0.22, 0.8]);
    sph(g, "#5a6a75", 0.1, [-0.1, 0, z > 0 ? 1.05 : -1.05], [1.2, 0.2, 0.7]);
    return g;
  };
  const seagullWingL = makeWing(0.18);
  const seagullWingR = makeWing(-0.18);

  // ekor abu-abu pipih
  const seagullTailG = new THREE.Group();
  seagullTailG.position.set(-0.42, 0.02, 0);
  seagullBodyG.add(seagullTailG);
  sph(seagullTailG, GULL_GREY, 0.16, [-0.18, 0, 0], [1.8, 0.35, 0.9]);

  // kaki oranye tipis (terlihat saat bertengger rendah)
  cyl(seagullBodyG, GULL_YELLOW, 0.025, 0.025, 0.22, [0.05, -0.36, 0.1]);
  cyl(seagullBodyG, GULL_YELLOW, 0.025, 0.025, 0.22, [0.05, -0.36, -0.1]);

  return { root: gull, refs: { seagullBodyG, seagullHeadG, seagullJawG, seagullWingL, seagullWingR, seagullTailG, seagullEyeL: eyeL, seagullEyeR: eyeR } };
}

// ---------------------------------------------------------------- penguin koloni (latar, sederhana)
function buildColonyPenguin(scale: number): THREE.Group {
  const g = new THREE.Group();
  g.scale.setScalar(scale);
  sph(g, PENG_BLACK, 0.42, [0, 0.55, 0], [1.0, 1.2, 0.92]);
  sph(g, PENG_WHITE, 0.34, [0.1, 0.47, 0], [0.85, 1.05, 0.8]);
  sph(g, PENG_BLACK, 0.3, [0.08, 1.05, 0], [1.0, 1.0, 0.95]);
  cone(g, PENG_ORANGE, 0.09, 0.28, [0.46, 1.03, 0], [0, 0, -Math.PI / 2]);
  sph(g, "#241d1a", 0.06, [0.26, 1.17, 0.2], [1, 1, 1], 0.25);
  sph(g, "#241d1a", 0.06, [0.26, 1.17, -0.2], [1, 1, 1], 0.25);
  return g;
}

// ---------------------------------------------------------------- world
export function buildWorld(scene: THREE.Scene): PenguinRefs {
  const g = scene as unknown as THREE.Group;

  // lapangan es: cakram es pucat kebiruan
  groundDisc(g, "#cfe9f5");
  // kilau es: beberapa bercak bening di permukaan
  const glintCols = ["#e8f6ff", "#bfe3f5", "#dff2fb"];
  [[-6, -3.5], [2, -4.5], [8, -3], [-10, -1], [4, 2.5], [-2, -6.5]].forEach(([x, z], i) => {
    const m = sph(g, glintCols[i % 3], 1.1, [x, 0.01, z], [1.6, 0.06, 1.1], 0.35);
    m.castShadow = false;
  });

  // laut di latar belakang (cakram biru jauh, z negatif)
  const seaG = new THREE.Group();
  seaG.position.set(0, -0.08, -24);
  g.add(seaG);
  const sea = new THREE.Mesh(new THREE.CircleGeometry(34, 48),
    new THREE.MeshStandardMaterial({ color: new THREE.Color("#4a90c2"), roughness: 0.35, metalness: 0, flatShading: false }));
  sea.rotation.x = -Math.PI / 2;
  sea.receiveShadow = true;
  seaG.add(sea);

  // gunung es di kejauhan
  [[-22, -26, 5.5], [6, -30, 7], [24, -24, 4.5], [-38, -22, 4]].forEach(([x, z, s]) => {
    sph(g, "#e8f6ff", s, [x, -s * 0.25, z], [1, 0.75, 1], 0.5).castShadow = false;
    sph(g, "#cfe9f5", s * 0.6, [x + s * 0.7, -s * 0.2, z + 1], [1, 0.7, 1], 0.5).castShadow = false;
  });

  // bongkahan es di lapangan (sedikit, ringan)
  const chunkSpots: [number, number, number][] = [
    [-4.5, -4.2, 1.0], [3.2, -5.0, 1.3], [10.5, -4.0, 0.9], [-12, -5.5, 1.2],
    [6.8, -6.2, 0.7], [-7.5, -7.0, 0.8], [13, -2.0, 0.6],
  ];
  chunkSpots.forEach(([x, z, s]) => {
    sph(g, "#eaf7ff", 0.55 * s, [x, 0.18 * s, z], [1.3, 0.7, 1.0], 0.4);
    sph(g, "#bfe3f5", 0.35 * s, [x + 0.4 * s, 0.1 * s, z + 0.2], [1.2, 0.6, 1.0], 0.4);
  });

  // retakan es besar (celah gelap memanjang, s2): lempeng gelap + tepi es retak
  const crackG = new THREE.Group();
  crackG.position.set(7.6, 0, -1.6);
  crackG.rotation.y = -0.5;
  g.add(crackG);
  sph(crackG, "#0d2a44", 1.0, [0, 0.02, 0], [3.2, 0.08, 0.55], 0.6).castShadow = false;
  sph(crackG, "#123a5c", 0.7, [0, 0.04, 0], [2.9, 0.08, 0.35], 0.6).castShadow = false;
  // tepi retakan: bongkahan kecil di kedua sisi
  [[-2.6, 0.55], [-1.2, -0.6], [0.4, 0.6], [1.8, -0.55], [2.8, 0.5]].forEach(([x, z]) => {
    sph(crackG, "#eaf7ff", 0.28, [x, 0.08, z], [1.3, 0.5, 0.9], 0.4);
  });

  // batu es tinggi (penanda s5, di ujung jalur pulang koloni)
  const rockG = new THREE.Group();
  rockG.position.set(-8.2, 0, -4.2);
  g.add(rockG);
  sph(rockG, "#d8eefb", 1.1, [0, 0.5, 0], [1.0, 1.0, 0.9], 0.4);
  sph(rockG, "#eaf7ff", 0.85, [0.1, 1.35, 0], [0.9, 1.0, 0.85], 0.4);
  sph(rockG, "#cfe9f5", 0.6, [-0.15, 2.05, 0.1], [0.85, 0.9, 0.8], 0.4);
  sph(rockG, "#ffffff", 0.32, [0.05, 2.45, 0], [1, 0.55, 1], 0.3);

  // koloni penguin di latar (18 ekor sederhana, deterministik, menghadap acak)
  const colonyG = new THREE.Group();
  g.add(colonyG);
  const cr = rng(41);
  for (let i = 0; i < 18; i++) {
    const x = -13 + cr() * 26;
    const z = -8.5 - cr() * 5.5;
    const p = buildColonyPenguin(0.85 + cr() * 0.3);
    p.position.set(x, 0, z);
    p.rotation.y = (cr() - 0.5) * 1.6 + (cr() > 0.5 ? 0 : Math.PI);
    colonyG.add(p);
  }

  // salju jatuh ringan (28 butir, posisi deterministik dari indeks)
  const snowG = new THREE.Group();
  g.add(snowG);
  for (let i = 0; i < 28; i++) {
    const s = sphT(snowG, "#ffffff", 0.06, 0.9, [0, 0, 0]);
    s.castShadow = false;
    s.userData.seed = i;
  }

  // awan + matahari
  const clouds = makeClouds(g, [
    [-10, 6.7, -16, 1.4], [5, 7.5, -19, 1.7], [14, 6.3, -14, 1.1], [-20, 7.2, -18, 1.5],
  ]);
  const sunMesh = new THREE.Mesh(new THREE.SphereGeometry(1.6, 24, 18),
    new THREE.MeshBasicMaterial({ color: "#ffd94d" }));
  sunMesh.position.set(-13.5, 7.9, -24);
  g.add(sunMesh);

  // kilau penutup di atas batu penanda (s5 klimaks)
  const sparkles = makeSparkles(g, [
    [-8.2, 3.4, -4.2], [-7.4, 3.0, -3.8], [-9.0, 3.0, -4.4], [-8.0, 3.9, -4.0],
    [-8.6, 2.8, -3.6], [-7.6, 3.6, -4.6], [-8.4, 4.2, -4.2], [-7.2, 2.6, -4.2],
  ], 1.2);

  // ---- bola es berkilau (sphere bening + kilau putih) — fix1: lebih biru +
  // lebih pekat supaya terbaca di atas es (sebelumnya larut dengan latar)
  const ballG = new THREE.Group();
  g.add(ballG);
  const ballMesh = sphT(ballG, "#8ec8ee", 0.48, 0.88, [0, 0, 0], [1, 1, 1]);
  (ballMesh.material as THREE.MeshStandardMaterial).roughness = 0.12;
  const ballGlint = sph(ballG, "#ffffff", 0.13, [0.16, 0.2, 0.28], [1, 1, 1], 0.2);
  ballGlint.castShadow = false;
  sph(ballG, "#ffffff", 0.07, [-0.2, 0.14, 0.3], [1, 1, 1], 0.2).castShadow = false;
  sph(ballG, "#5aa8dd", 0.16, [-0.14, -0.18, 0.1], [1, 1, 1], 0.3).castShadow = false;

  const penguin = buildPenguin();
  g.add(penguin.root);
  const sealion = buildSealion();
  g.add(sealion.root);
  sealion.root.scale.setScalar(1.05);
  const seagull = buildSeagull();
  g.add(seagull.root);

  return {
    penguin: penguin.root, ...penguin.refs,
    sealion: sealion.root, ...sealion.refs,
    seagull: seagull.root, ...seagull.refs,
    ballG, ballMesh, ballGlint,
    crackG, rockG, colonyG, snowG, seaG, clouds, sparkles, sunMesh,
  };
}
