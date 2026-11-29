import * as THREE from "three";
import {
  sph, sphT, cone, cyl,
  groundDisc, makeClouds, makeTree, makeBush, makeFlowers, makeGrassTufts, makeSun,
} from "../../shared/kit";

export interface BunglonRefs {
  cham: THREE.Group; bodyG: THREE.Group; headG: THREE.Group; jawG: THREE.Group;
  tailG: THREE.Group; eyeL: THREE.Group; eyeR: THREE.Group;
  foldG: THREE.Group;
  tongueG: THREE.Group; shaft: THREE.Mesh; padG: THREE.Group; padWrap: THREE.Mesh;
  strands: THREE.Mesh[]; streaks: THREE.Mesh[];
  flyG: THREE.Group; wingL: THREE.Mesh; wingR: THREE.Mesh;
  diag: THREE.Group; muscle1: THREE.Mesh; muscle2: THREE.Mesh;
  sheaths: THREE.Mesh[]; diagPad: THREE.Mesh; diagArrow: THREE.Group;
  clouds: THREE.Group[]; flowers: THREE.Group[];
  throat: THREE.Mesh;
}

// Palet gaya 3D halus kanal: hijau jenuh cerah, siluet membulat.
export const SKIN = "#5db84a";
export const SKIN_DARK = "#4da53d";
export const SKIN_LIGHT = "#a8d97c";
export const SKIN_STRIPE = "#8fd06a";
export const TONGUE = "#e86a8a";
export const TONGUE_LIGHT = "#f4a7bc";
export const MOUTH_POS = new THREE.Vector3(-0.67, 2.16, 0); // ujung moncong (dunia)
export const FLY_POS = new THREE.Vector3(3.55, 2.2, 0);
export const TONGUE_MAX = MOUTH_POS.distanceTo(FLY_POS); // ±4,26 satuan ≈ jangkauan lidah

function buildChameleon(): {
  root: THREE.Group;
  refs: Pick<BunglonRefs, "bodyG" | "headG" | "jawG" | "tailG" | "eyeL" | "eyeR" | "foldG" | "throat">;
} {
  const root = new THREE.Group();
  root.position.set(-2.35, 1.42, 0); // berdiri di atas ranting (telapak di y ±1,26)

  const bodyG = new THREE.Group();
  bodyG.position.set(0, 0.52, 0);
  root.add(bodyG);

  // badan: ellipsoid hijau, perut terang, punggung lebih gelap, garis sisi
  sph(bodyG, SKIN, 0.52, [0, 0, 0], [1.9, 0.95, 0.72]);
  sph(bodyG, SKIN_LIGHT, 0.44, [0.02, -0.13, 0], [1.8, 0.75, 0.6]);
  sph(bodyG, SKIN_DARK, 0.46, [-0.04, 0.15, 0], [1.85, 0.62, 0.62]);
  sph(bodyG, SKIN_STRIPE, 0.47, [0, 0.0, 0], [1.86, 0.3, 0.74]);
  // jambul punggung: deretan kerucut kecil membulat di sepanjang punggung
  for (let i = 0; i < 7; i++) {
    const x = -0.78 + i * 0.26;
    const y = 0.47 - Math.abs(i - 3) * 0.022;
    cone(bodyG, SKIN_DARK, 0.085, 0.2, [x, y, 0]);
  }

  // ekor melingkar (spiral bola-bola mengecil) — menggantung di belakang-bawah
  const tailG = new THREE.Group();
  tailG.position.set(-0.92, 0.18, 0);
  bodyG.add(tailG);
  {
    const cx = -0.3, cy = -0.32;
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const a = -0.5 + t * 4.6;
      const rad = 0.37 * (1 - t * 0.45);
      const px = cx + Math.cos(a) * rad;
      const py = cy + Math.sin(a) * rad;
      sph(tailG, i % 2 ? SKIN : SKIN_DARK, 0.115 - t * 0.06, [px, py, 0]);
    }
  }

  // kaki: 2 pasang mencengkeram ranting (silinder atas + bawah + telapak pipih)
  const mkLeg = (x: number, z: number) => {
    const g = new THREE.Group();
    g.position.set(x, -0.28, z);
    bodyG.add(g);
    cyl(g, SKIN_DARK, 0.085, 0.075, 0.42, [0, -0.18, z > 0 ? 0.07 : -0.07], [z > 0 ? 0.35 : -0.35, 0, 0.15]);
    cyl(g, SKIN, 0.065, 0.055, 0.4, [0.05, -0.5, z > 0 ? 0.16 : -0.16], [z > 0 ? 0.5 : -0.5, 0, -0.1]);
    sph(g, SKIN_DARK, 0.1, [0.08, -0.68, z > 0 ? 0.24 : -0.24], [1.35, 0.55, 1.5]);
  };
  mkLeg(0.52, 0.3); mkLeg(0.52, -0.3); mkLeg(-0.55, 0.3); mkLeg(-0.55, -0.3);

  // kepala: tengkorak + casque + moncong; rahang bawah berpivot
  const headG = new THREE.Group();
  headG.position.set(1.02, 0.3, 0);
  bodyG.add(headG);
  sph(headG, SKIN, 0.34, [0, 0, 0], [1.15, 1.0, 0.8]);
  sph(headG, SKIN_DARK, 0.3, [-0.1, 0.17, 0], [0.95, 1.1, 0.68]); // casque
  cone(headG, SKIN_DARK, 0.13, 0.34, [-0.34, 0.3, 0], [0, 0, 0.8]);
  sph(headG, SKIN, 0.24, [0.3, -0.05, 0], [1.5, 0.72, 0.72]); // moncong
  sph(headG, SKIN_LIGHT, 0.2, [0.28, -0.16, 0], [1.45, 0.55, 0.66]);
  const throat = sph(headG, SKIN_LIGHT, 0.16, [0.05, -0.3, 0], [1.1, 0.8, 0.8]);

  const jawG = new THREE.Group();
  jawG.position.set(0.02, -0.15, 0);
  headG.add(jawG);
  sph(jawG, SKIN_LIGHT, 0.19, [0.24, -0.04, 0], [1.6, 0.5, 0.68]);

  // mata menara: kerucut + bola mata gelap mengkilap; bisa berputar membidik
  const mkEye = (z: number) => {
    const g = new THREE.Group();
    g.position.set(0.1, 0.15, z);
    headG.add(g);
    const c = cone(g, SKIN_DARK, 0.14, 0.24, [0, 0.02, z > 0 ? 0.06 : -0.06], [z > 0 ? Math.PI / 2.4 : -Math.PI / 2.4, 0, 0]);
    c.castShadow = false;
    sph(g, "#2b2118", 0.075, [0.02, 0.05, z > 0 ? 0.16 : -0.16], [1, 1, 1], 0.25);
    sph(g, "#ffffff", 0.026, [0.05, 0.1, z > 0 ? 0.21 : -0.21], [1, 1, 1], 0.2);
    return g;
  };
  const eyeL = mkEye(0.24);
  const eyeR = mkEye(-0.24);

  // lidah terlipat (di dalam mulut): tumpukan cakram merah muda di atas
  // batang tulang lidah putih — terlihat saat rahang membuka pada sc2.
  const foldG = new THREE.Group();
  foldG.position.set(0.06, -0.22, 0);
  headG.add(foldG);
  cyl(foldG, "#efe6cf", 0.04, 0.04, 0.62, [0.12, 0, 0], [0, 0, Math.PI / 2]);
  for (let i = 0; i < 4; i++) {
    cyl(foldG, i % 2 ? TONGUE : TONGUE_LIGHT, 0.135, 0.135, 0.065, [-0.04 + i * 0.105, 0.02, 0], [0, 0, Math.PI / 2]);
  }
  foldG.visible = false;

  return { root, refs: { bodyG, headG, jawG, tailG, eyeL, eyeR, foldG, throat } };
}

function buildTongue(): Pick<BunglonRefs, "tongueG" | "shaft" | "padG" | "padWrap" | "strands" | "streaks"> {
  const tongueG = new THREE.Group();
  tongueG.position.copy(MOUTH_POS);
  // batang lidah: silinder satuan (0..1 di +X), diskala-x sesuai panjang
  const geo = new THREE.CylinderGeometry(0.048, 0.062, 1, 12);
  geo.rotateZ(-Math.PI / 2);
  geo.translate(0.5, 0, 0);
  const shaft = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: new THREE.Color(TONGUE), roughness: 0.45 }));
  shaft.castShadow = true;
  tongueG.add(shaft);
  // bantalan ujung: bola pipih merah muda + pembungkus tembus pandang
  const padG = new THREE.Group();
  tongueG.add(padG);
  sph(padG, "#f07f9d", 0.145, [0, 0, 0], [1.35, 0.9, 0.95], 0.4);
  const padWrap = sphT(padG, "#f7b1c4", 0.19, 0.0, [0, 0, 0], [1.45, 1.05, 1.05]);
  // untaian lendir: 3 silinder tipis dari bantalan ke arah mangsa
  const strands: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const g = new THREE.CylinderGeometry(0.013, 0.013, 1, 6);
    g.rotateZ(-Math.PI / 2);
    g.translate(0.5, 0, 0);
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({
      color: new THREE.Color("#ffe9a8"), roughness: 0.25, transparent: true, opacity: 0.85,
    }));
    m.position.set(0.1, (i - 1) * 0.05, (i % 2 ? 0.05 : -0.05));
    m.visible = false;
    padG.add(m);
    strands.push(m);
  }
  // garis kecepatan (slow-motion sc6): kerucut putih memanjang di belakang bantalan
  const streaks: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const m = cone(tongueG, "#ffffff", 0.03, 1.1, [0, (i - 1.5) * 0.14, (i % 2 ? 0.12 : -0.12)], [0, 0, Math.PI / 2]);
    (m.material as THREE.MeshStandardMaterial).transparent = true;
    (m.material as THREE.MeshStandardMaterial).opacity = 0.0;
    m.castShadow = false;
    streaks.push(m);
  }
  tongueG.visible = false;
  return { tongueG, shaft, padG, padWrap, strands, streaks };
}

function buildFly(): Pick<BunglonRefs, "flyG" | "wingL" | "wingR"> {
  const flyG = new THREE.Group();
  flyG.position.copy(FLY_POS);
  sph(flyG, "#4a3826", 0.11, [0, 0, 0], [1.5, 1.0, 1.0], 0.6);
  sph(flyG, "#33261a", 0.085, [0.16, 0.02, 0], [1, 0.95, 0.95], 0.5);
  sph(flyG, "#8c2f2f", 0.038, [0.22, 0.06, 0.055], [1, 1, 1], 0.3);
  sph(flyG, "#8c2f2f", 0.038, [0.22, 0.06, -0.055], [1, 1, 1], 0.3);
  sph(flyG, "#6b543a", 0.09, [-0.14, -0.01, 0], [1.1, 0.9, 0.9], 0.6);
  const wingGeo = new THREE.SphereGeometry(0.11, 16, 12);
  const wingMat = new THREE.MeshStandardMaterial({ color: new THREE.Color("#ffffff"), roughness: 0.3, transparent: true, opacity: 0.45 });
  const wingL = new THREE.Mesh(wingGeo, wingMat);
  wingL.position.set(-0.02, 0.12, 0.09); wingL.scale.set(1.5, 0.25, 0.8);
  flyG.add(wingL);
  const wingR = new THREE.Mesh(wingGeo, wingMat.clone());
  wingR.position.set(-0.02, 0.12, -0.09); wingR.scale.set(1.5, 0.25, 0.8);
  flyG.add(wingR);
  return { flyG, wingL, wingR };
}

function buildDiagram(): Pick<BunglonRefs, "diag" | "muscle1" | "muscle2" | "sheaths" | "diagPad" | "diagArrow"> {
  const diag = new THREE.Group();
  // papan penjelas krem (seperti papan tulis kelas sains)
  const panel = new THREE.Mesh(new THREE.BoxGeometry(11.4, 5.2, 0.18),
    new THREE.MeshStandardMaterial({ color: new THREE.Color("#fdf6e0"), roughness: 0.95 }));
  panel.position.set(0, 2.15, -0.85);
  panel.receiveShadow = true;
  diag.add(panel);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(11.9, 5.7, 0.1),
    new THREE.MeshStandardMaterial({ color: new THREE.Color("#8a5a36"), roughness: 0.9 }));
  frame.position.set(0, 2.15, -0.98);
  diag.add(frame);

  const CY = 2.25; // sumbu mekanisme
  // tulang lidah (prosesus entoglosal): batang putih tulang + ujung bulat
  cyl(diag, "#e9e1cb", 0.075, 0.075, 5.8, [0, CY, 0], [0, 0, Math.PI / 2]);
  sph(diag, "#e9e1cb", 0.13, [2.9, CY, 0]);
  // selubung kolagen: 3 tabung bersarang tembus pandang (asal di ujung kiri)
  const sheaths: THREE.Mesh[] = [];
  const cols = ["#f2a65a", "#ef8354", "#e86a8a"];
  [0.3, 0.235, 0.17].forEach((r, i) => {
    const g = new THREE.CylinderGeometry(r, r, 2.7, 24, 1, true);
    g.rotateZ(-Math.PI / 2);
    g.translate(1.35, 0, 0);
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({
      color: new THREE.Color(cols[i]), roughness: 0.5, transparent: true, opacity: 0.4,
      side: THREE.DoubleSide, depthWrite: false,
    }));
    m.position.set(-2.3, CY, 0);
    diag.add(m);
    sheaths.push(m);
  });
  // otot akselerator: dua torus merah melingkari selubung
  const mkMuscle = (x: number) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.17, 14, 28),
      new THREE.MeshStandardMaterial({ color: new THREE.Color("#d64545"), roughness: 0.55 }));
    m.position.set(x, CY, 0);
    m.rotation.y = Math.PI / 2;
    m.castShadow = true;
    diag.add(m);
    return m;
  };
  const muscle1 = mkMuscle(0.75);
  const muscle2 = mkMuscle(0.15);
  // bantalan lidah (proyektil) di ujung selubung
  const diagPad = sph(diag, "#f07f9d", 0.3, [1.35, CY, 0], [1.35, 0.9, 0.9], 0.4);
  // tali retraktor: garis tipis gelap dari bantalan ke belakang bawah
  cyl(diag, "#7a6a55", 0.03, 0.03, 4.4, [-0.85, CY - 0.42, 0], [0, 0, Math.PI / 2]);
  // panah arah tembak (muncul saat pelepasan)
  const diagArrow = new THREE.Group();
  cyl(diagArrow, "#f2b705", 0.06, 0.06, 1.1, [0, 0, 0], [0, 0, Math.PI / 2]);
  cone(diagArrow, "#f2b705", 0.17, 0.45, [0.75, 0, 0], [0, 0, -Math.PI / 2]);
  diagArrow.position.set(3.3, CY + 0.75, 0);
  diagArrow.visible = false;
  diag.add(diagArrow);

  diag.visible = false;
  return { diag, muscle1, muscle2, sheaths, diagPad, diagArrow };
}

export function buildWorld(scene: THREE.Scene): BunglonRefs {
  scene.background = new THREE.Color("#a8dcf0");
  groundDisc(scene, "#79c25e", 80);
  makeSun(scene, 14, 9.5, -22, 1.9);
  const clouds = makeClouds(scene, [[-13, 8.6, -20, 1.3], [9, 9.8, -24, 1.6], [20, 7.6, -18, 1.0], [-22, 10.5, -26, 1.8]]);
  makeTree(scene, -9.5, -6.5, 1.5);
  makeTree(scene, 10.5, -7.5, 1.8);
  makeTree(scene, 17, -4, 1.2);
  makeBush(scene, -7.5, -2.5, 1.1);
  makeBush(scene, 8.6, -2.2, 1.3);
  makeBush(scene, 13.5, 1.5, 0.9);
  const flowers = makeFlowers(scene, 26, 7, -11, 13, 1.5, 5.5, (x, z) => Math.abs(z) < 1.2 && x > -6 && x < 6);
  makeGrassTufts(scene, 40, 21, -13, 15, -3, 6);

  // ranting utama membentang horizontal; bunglon berdiri di atasnya
  const branch = cyl(scene, "#8a5a36", 0.21, 0.26, 15.5, [0.4, 1.02, 0], [0, 0, Math.PI / 2]);
  branch.rotation.x = 0.04;
  cyl(scene, "#7a4e2e", 0.12, 0.17, 4.6, [5.6, 0.35, 0.4], [0.25, 0, 0.5]); // cabang bawah kanan
  cyl(scene, "#7a4e2e", 0.1, 0.15, 3.8, [-5.4, 0.3, -0.3], [-0.2, 0, -0.55]); // cabang bawah kiri
  // daun-daun di ujung ranting kanan (tempat lalat berputar)
  sph(scene, "#3f9e4d", 0.5, [4.4, 1.5, 0.35], [1.5, 0.4, 0.9]);
  sph(scene, "#359046", 0.42, [3.6, 1.42, -0.4], [1.4, 0.38, 0.85]);
  sph(scene, "#49ac57", 0.4, [5.2, 1.35, -0.2], [1.3, 0.36, 0.8]);
  sph(scene, "#3f9e4d", 0.44, [-4.6, 1.45, 0.3], [1.45, 0.4, 0.9]);

  const cham = buildChameleon();
  scene.add(cham.root);
  const tongue = buildTongue();
  scene.add(tongue.tongueG);
  const fly = buildFly();
  scene.add(fly.flyG);
  const diagram = buildDiagram();
  scene.add(diagram.diag);

  return {
    cham: cham.root, ...cham.refs, ...tongue, ...fly, ...diagram,
    clouds, flowers,
  };
}
