import * as THREE from "three";
import { sph, sphT, cyl, cone, smat, smatT } from "../../shared/kit";

// ------------------------------------------------------------------
// Dunia: Baghdad kuno — halaman rumah tanah liat (eksterior) +
// dapur miskin (interior, digeser jauh di +X). Tokoh manusia low-poly
// halus ber-rig penuh: lengan berengsel bahu/siku, kaki berengsel
// pinggul/lutut, alis + mulut untuk ekspresi & bicara.
// Tokoh dibangun menghadap +Z setempat; putar root.rotation.y untuk arah.
// ------------------------------------------------------------------

export function box(
  parent: THREE.Object3D, color: string, w: number, h: number, d: number,
  p: [number, number, number], rot: [number, number, number] = [0, 0, 0], rough = 0.95,
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), smat(color, rough));
  m.position.set(...p); m.rotation.set(...rot);
  m.castShadow = true; m.receiveShadow = true;
  parent.add(m); return m;
}

export interface HumanRefs {
  root: THREE.Group;
  hipG: THREE.Group;           // panggul — turun saat berlutut/duduk
  spine: THREE.Group;          // dada — condong
  headG: THREE.Group;          // poros leher
  browL: THREE.Mesh; browR: THREE.Mesh;
  mouthOpen: THREE.Mesh; mouthLine: THREE.Mesh; mouthSmile: THREE.Mesh;
  eyeL: THREE.Mesh; eyeR: THREE.Mesh;
  shL: THREE.Group; elL: THREE.Group; shR: THREE.Group; elR: THREE.Group;
  palmL: THREE.Mesh; palmR: THREE.Mesh;
  hipL: THREE.Group; kneeL: THREE.Group; hipR: THREE.Group; kneeR: THREE.Group;
  skirt: THREE.Mesh;
}

export interface HumanOpts {
  skin: string; robe: string; robeDark: string; pants: string;
  turban?: string; beard?: string; hair?: string; patch?: boolean; belt: string;
  seated?: boolean;
}

function limb(parent: THREE.Object3D, color: string, r: number, len: number, rEnd?: number): THREE.Group {
  const g = new THREE.Group(); parent.add(g);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rEnd ?? r * 0.82, r, len, 14), smat(color));
  m.position.y = -len / 2; m.castShadow = true; g.add(m);
  return g;
}

export function makeHuman(o: HumanOpts): { root: THREE.Group; refs: HumanRefs } {
  const root = new THREE.Group();
  const hipG = new THREE.Group(); hipG.position.y = 1.42; root.add(hipG);

  // rok jubah (kerucut) — menutupi paha; diskala saat berlutut
  const skirt = cyl(hipG, o.robeDark, 0.40, 0.60, 1.02, [0, -0.46, 0]);
  // torso + bahu
  const spine = new THREE.Group(); hipG.add(spine);
  cyl(spine, o.robe, 0.335, 0.46, 1.02, [0, 0.56, 0]);
  sph(spine, o.robe, 0.36, [0, 1.05, 0], [1.28, 0.60, 0.92]);
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.435, 0.045, 10, 24), smat(o.belt, 0.8));
  belt.rotation.x = Math.PI / 2; belt.position.y = 0.14; belt.castShadow = true; spine.add(belt);
  if (o.patch) {
    box(spine, "#a68a5e", 0.24, 0.28, 0.03, [0.24, 0.48, 0.335], [0, 0.5, 0.25]);
    box(spine, "#8f744c", 0.18, 0.20, 0.03, [-0.26, 0.10, 0.33], [0, -0.55, -0.15]);
  }
  cyl(spine, o.skin, 0.105, 0.12, 0.18, [0, 1.16, 0]); // leher

  // ---- kepala
  const headG = new THREE.Group(); headG.position.y = 1.24; spine.add(headG);
  sph(headG, o.skin, 0.40, [0, 0.40, 0], [0.94, 1.02, 0.98]);
  sph(headG, o.skin, 0.055, [0, 0.33, 0.395], [0.85, 1.15, 0.9], 0.7); // hidung
  sph(headG, o.skin, 0.075, [0.382, 0.40, 0], [0.35, 0.7, 0.6], 0.8);  // telinga
  sph(headG, o.skin, 0.075, [-0.382, 0.40, 0], [0.35, 0.7, 0.6], 0.8);
  const eyeL = sph(headG, "#2a1e16", 0.047, [0.145, 0.47, 0.352], [1, 1.15, 0.6], 0.3);
  const eyeR = sph(headG, "#2a1e16", 0.047, [-0.145, 0.47, 0.352], [1, 1.15, 0.6], 0.3);
  sph(headG, "#ffffff", 0.016, [0.158, 0.50, 0.385], [1, 1, 1], 0.2);
  sph(headG, "#ffffff", 0.016, [-0.132, 0.50, 0.385], [1, 1, 1], 0.2);
  const browGeo = new THREE.BoxGeometry(0.15, 0.03, 0.03);
  const browMat = smat(o.beard ?? o.hair ?? "#3a2c22", 0.9);
  const browL = new THREE.Mesh(browGeo, browMat); browL.position.set(0.145, 0.60, 0.362); browL.castShadow = false; headG.add(browL);
  const browR = new THREE.Mesh(browGeo, browMat); browR.position.set(-0.145, 0.60, 0.362); browR.castShadow = false; headG.add(browR);
  // mulut: tiga varian, ditukar pose
  const mouthOpen = sph(headG, "#59332a", 0.052, [0, 0.155, 0.372], [1.05, 0.4, 0.45], 0.6);
  const mouthLine = box(headG, "#6b4433", 0.11, 0.024, 0.02, [0, 0.165, 0.378]); mouthLine.castShadow = false;
  const smileGeo = new THREE.TorusGeometry(0.085, 0.02, 8, 18, Math.PI);
  const mouthSmile = new THREE.Mesh(smileGeo, smat("#6b4433", 0.7));
  mouthSmile.position.set(0, 0.185, 0.372); mouthSmile.rotation.z = Math.PI; mouthSmile.castShadow = false; headG.add(mouthSmile);
  mouthSmile.visible = false;

  if (o.beard) {
    sph(headG, o.beard, 0.21, [0, -0.03, 0.27], [1.08, 0.92, 0.78], 1);      // janggut utama
    sph(headG, o.beard, 0.13, [0.17, 0.10, 0.28], [0.9, 1.0, 0.8], 1);       // sisi
    sph(headG, o.beard, 0.13, [-0.17, 0.10, 0.28], [0.9, 1.0, 0.8], 1);
    box(headG, o.beard, 0.20, 0.05, 0.05, [0, 0.225, 0.375]);                 // kumis
  }
  if (o.turban) {
    const t1 = new THREE.Mesh(new THREE.TorusGeometry(0.385, 0.125, 12, 26), smat(o.turban, 0.95));
    t1.rotation.x = Math.PI / 2 - 0.12; t1.position.y = 0.70; t1.castShadow = true; headG.add(t1);
    sph(headG, o.turban, 0.335, [0, 0.76, -0.02], [1, 0.66, 1], 0.95);
    box(headG, o.turban, 0.16, 0.42, 0.05, [-0.30, 0.42, -0.30], [0.15, 0.3, 0.1]); // ekor sorban
  } else if (o.hair) {
    sph(headG, o.hair, 0.408, [0, 0.465, -0.025], [0.96, 0.86, 1.0], 1);     // rambut
  }

  // ---- lengan (poros bahu di spine, poros siku)
  const mkArm = (side: 1 | -1) => {
    const sh = new THREE.Group(); sh.position.set(0.47 * side, 0.98, 0); spine.add(sh);
    sph(sh, o.robe, 0.155, [0, -0.02, 0], [1, 1.1, 1]);                       // bahu baju
    const upper = limb(sh, o.robe, 0.125, 0.58, 0.10);
    const el = new THREE.Group(); el.position.y = -0.58; upper.add(el);
    // lengan dibuat anak poros bahu lewat grup atas; siku membawa lengan bawah
    const fore = limb(el, o.robe, 0.10, 0.50, 0.085);
    fore.position.y = 0; // grup saja
    const hand = sph(el, o.skin, 0.092, [0, -0.55, 0.01], [0.85, 1.2, 0.9], 0.75);
    const palm = box(el, o.skin, 0.17, 0.028, 0.20, [0, -0.56, 0.03]); palm.castShadow = false;
    palm.visible = false;
    return { sh, el, hand, palm };
  };
  const aL = mkArm(1), aR = mkArm(-1);

  // ---- kaki (poros pinggul di hipG, poros lutut)
  const mkLeg = (side: 1 | -1) => {
    const hip = new THREE.Group(); hip.position.set(0.175 * side, -0.04, 0); hipG.add(hip);
    const thigh = limb(hip, o.pants, 0.135, 0.70, 0.11);
    const knee = new THREE.Group(); knee.position.y = -0.70; thigh.add(knee);
    limb(knee, o.pants, 0.105, 0.66, 0.09);
    box(knee, "#6e5136", 0.15, 0.075, 0.31, [0, -0.685, 0.055]);             // sandal/kaki
    return { hip, knee };
  };
  let hipL: THREE.Group, kneeL: THREE.Group, hipR: THREE.Group, kneeR: THREE.Group;
  if (o.seated) {
    // gundukan jubah duduk bersila + ujung kaki mengintip
    const mound = sph(root, o.robeDark, 0.78, [0, 0.16, 0.06], [1.12, 0.52, 0.95]);
    mound.receiveShadow = true;
    box(root, "#6e5136", 0.15, 0.07, 0.30, [0.34, 0.035, 0.62], [0, 0.5, 0]);
    box(root, "#6e5136", 0.15, 0.07, 0.30, [-0.34, 0.035, 0.62], [0, -0.5, 0]);
    const dummy = new THREE.Group();
    hipL = dummy; kneeL = dummy; hipR = dummy; kneeR = dummy;
  } else {
    const lL = mkLeg(1), lR = mkLeg(-1);
    hipL = lL.hip; kneeL = lL.knee; hipR = lR.hip; kneeR = lR.knee;
  }

  const refs: HumanRefs = {
    root, hipG, spine, headG, browL, browR, mouthOpen, mouthLine, mouthSmile,
    eyeL, eyeR, shL: aL.sh, elL: aL.el, shR: aR.sh, elR: aR.el,
    palmL: aL.palm, palmR: aR.palm, hipL, kneeL, hipR, kneeR, skirt,
  };
  return { root, refs };
}

// ------------------------------------------------------------------
export interface BisyrRefs {
  man: HumanRefs;
  bisyr: HumanRefs;
  sack: THREE.Group;          // karung tepung di dapur (dijungkirkan)
  dust: THREE.Mesh[];         // semburan debu tepung terakhir
  doorL: THREE.Group; doorR: THREE.Group;   // daun pintu kayu (pintu ijabah)
  doorGlow: THREE.Mesh;       // cahaya dari celah pintu
  cone: THREE.Mesh;           // kerucut cahaya doa
  motes: THREE.Mesh[];        // partikel cahaya naik
  spot: THREE.SpotLight;      // lampu sorot doa (intensitas dianimasikan)
  lampFlame: THREE.Mesh;      // nyala lampu minyak dapur (berkedip)
}

const WOOD = "#7a5230", WOOD_D = "#5f3f24", MUD = "#c9a26d", MUD_D = "#b28a54";

function buildExterior(scene: THREE.Scene, refs: Partial<BisyrRefs>) {
  const g = new THREE.Group(); scene.add(g);
  // tanah + jalan setapak
  const ground = new THREE.Mesh(new THREE.CircleGeometry(60, 48), smat("#dcbd85", 1));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; g.add(ground);
  const pathCols = ["#cbb083", "#bfa276", "#d3ba8f"];
  [[-3.9, 0.9], [-2.9, 0.4], [-1.9, 0.75], [-0.9, 0.3], [0.2, 0.65], [1.3, 0.35]].forEach(([x, z], i) =>
    sph(g, pathCols[i % 3], 0.42, [x, 0.012, z], [1.25, 0.10, 0.85], 1).receiveShadow = true);
  // bukit pasir jauh
  sph(g, "#e3c491", 9, [-16, -1.2, -17], [1.5, 0.42, 1], 1).castShadow = false;
  sph(g, "#e8cd9c", 11, [13, -1.6, -20], [1.6, 0.40, 1], 1).castShadow = false;
  sph(g, "#dfc08a", 7, [2, -1.0, -24], [1.8, 0.38, 1], 1).castShadow = false;

  // dinding rumah tanah liat + pintu + jendela
  box(g, MUD, 11.5, 4.8, 0.7, [0.4, 2.4, -2.6]);
  box(g, MUD_D, 11.9, 0.5, 1.0, [0.4, 4.95, -2.6]);                            // lis atap
  for (let i = 0; i < 5; i++) cyl(g, WOOD_D, 0.09, 0.09, 11.6, [-4.6 + i * 2.6, 4.62, -2.15], [0, 0, Math.PI / 2]); // gelagar atap
  box(g, MUD_D, 1.9, 3.1, 0.25, [2.05, 1.55, -2.22]);                          // kusen pintu
  const mkDoor = (side: 1 | -1) => {
    const dg = new THREE.Group(); dg.position.set(2.05 + 0.44 * side, 0, -2.14); g.add(dg);
    const panel = box(dg, WOOD, 0.86, 2.92, 0.09, [-0.44 * side, 1.48, 0]);
    box(dg, WOOD_D, 0.80, 0.12, 0.11, [-0.44 * side, 2.35, 0.01]);
    box(dg, WOOD_D, 0.80, 0.12, 0.11, [-0.44 * side, 0.75, 0.01]);
    panel.castShadow = true;
    return dg;
  };
  refs.doorL = mkDoor(1); refs.doorR = mkDoor(-1);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 2.9),
    new THREE.MeshBasicMaterial({ color: "#ffedb5", transparent: true, opacity: 0 }));
  glow.position.set(2.05, 1.48, -2.30); g.add(glow); refs.doorGlow = glow;
  // jendela berkisi
  box(g, MUD_D, 1.15, 1.25, 0.2, [-2.3, 2.9, -2.22]);
  box(g, "#3d2c1c", 0.95, 1.05, 0.1, [-2.3, 2.9, -2.18]);
  for (let i = -1; i <= 1; i++) box(g, WOOD, 0.09, 1.05, 0.06, [-2.3 + i * 0.32, 2.9, -2.10]);
  box(g, WOOD, 0.95, 0.09, 0.06, [-2.3, 2.9, -2.10]);
  // tenda kecil di atas pintu
  box(g, "#a9825a", 2.6, 0.08, 1.3, [2.05, 3.45, -1.75], [0.5, 0, 0]);
  cyl(g, WOOD_D, 0.05, 0.05, 1.6, [0.35, 2.6, -1.25], [0.5, 0, 0]);
  cyl(g, WOOD_D, 0.05, 0.05, 1.6, [3.55, 2.6, -1.25], [0.5, 0, 0]);

  // pohon kurma
  const palm = new THREE.Group(); palm.position.set(-4.6, 0, -1.7); g.add(palm);
  for (let i = 0; i < 5; i++)
    cyl(palm, "#8a6844", 0.16 - i * 0.012, 0.19 - i * 0.012, 0.85, [i * 0.14, 0.42 + i * 0.8, 0], [0, 0, -0.17]);
  const top = new THREE.Group(); top.position.set(0.72, 4.35, 0); palm.add(top);
  for (let i = 0; i < 8; i++) {
    const fr = cone(top, i % 2 ? "#4c9440" : "#57a047", 0.16, 2.3, [0, 0, 0]);
    fr.rotation.set(0, (i / 8) * Math.PI * 2, 0);
    fr.rotateX(1.85); fr.position.y = 0.55; fr.translateY(0.9);
  }
  sph(top, "#7a4a26", 0.17, [0.25, -0.15, 0.15]); sph(top, "#7a4a26", 0.15, [-0.1, -0.22, -0.2]);

  // tikar tenun tempat Bisyr duduk
  const mat = box(g, "#b3813f", 3.6, 0.055, 2.3, [0.1, 0.028, 0.15]); mat.receiveShadow = true;
  box(g, "#8f5f27", 3.6, 0.058, 0.28, [0.1, 0.029, -0.75]);
  box(g, "#8f5f27", 3.6, 0.058, 0.28, [0.1, 0.029, 1.05]);
  box(g, "#d9a75a", 3.6, 0.058, 0.16, [0.1, 0.029, 0.15]);
  // kendi & pot tanah liat
  sph(g, "#a5673a", 0.30, [-3.1, 0.30, -1.85], [1, 1.05, 1]); cyl(g, "#a5673a", 0.13, 0.17, 0.25, [-3.1, 0.68, -1.85]);
  sph(g, "#b5713f", 0.22, [-2.62, 0.21, -1.95], [1, 0.95, 1]);
  sph(g, "#96602f", 0.19, [3.6, 0.18, -1.9], [1, 0.95, 1]);
  // tumpukan kayu bakar
  for (let i = 0; i < 4; i++) cyl(g, WOOD_D, 0.07, 0.07, 1.1, [4.3, 0.08 + (i > 1 ? 0.15 : 0), -1.6 + (i % 2) * 0.18], [Math.PI / 2, 0, 0.2]);
}

function buildKitchen(scene: THREE.Scene, refs: Partial<BisyrRefs>) {
  const g = new THREE.Group(); g.position.set(40, 0, 0); scene.add(g);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(30, 40), smat("#9a7a4e", 1));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; g.add(floor);
  box(g, "#a37f52", 10, 4.6, 0.6, [0, 2.3, -2.4]);                              // dinding belakang
  box(g, "#96754a", 0.6, 4.6, 7, [-3.4, 2.3, 0.6]);                            // dinding kiri
  // jendela kecil + berkas cahaya
  box(g, "#6b4e2e", 1.0, 1.1, 0.15, [-3.05, 3.0, -0.6], [0, Math.PI / 2, 0]);
  const shaft = new THREE.Mesh(new THREE.ConeGeometry(1.15, 4.6, 20, 1, true),
    new THREE.MeshBasicMaterial({ color: "#ffe9b0", transparent: true, opacity: 0.10, depthWrite: false, side: THREE.DoubleSide }));
  shaft.position.set(-2.2, 2.1, -0.45); shaft.rotation.z = 0.9; g.add(shaft);
  // rak + guci
  box(g, WOOD_D, 2.2, 0.09, 0.5, [1.9, 2.5, -2.05]);
  sph(g, "#a5673a", 0.20, [1.35, 2.72, -2.05], [1, 1.05, 1]);
  sph(g, "#8f744c", 0.16, [1.95, 2.68, -2.05], [1, 1.0, 1]);
  box(g, WOOD, 0.42, 0.55, 0.36, [2.55, 2.82, -2.05]);                          // peti kecil
  // lampu minyak di lantai
  sph(g, "#7c5a30", 0.16, [-1.9, 0.07, 1.15], [1.25, 0.5, 1.25], 0.6);
  const flame = sph(g, "#ffca6a", 0.055, [-1.9, 0.24, 1.15], [0.8, 1.5, 0.8], 0.3);
  (flame.material as THREE.MeshStandardMaterial).emissive = new THREE.Color("#ff9d2e");
  (flame.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.6;
  refs.lampFlame = flame;
  const lampLight = new THREE.PointLight("#ffb45e", 6, 7, 1.8); lampLight.position.set(38.1, 0.7, 1.15); scene.add(lampLight);

  // tikar + mangkuk kosong
  const mat = box(g, "#a87c40", 3.0, 0.05, 2.0, [0.2, 0.025, 0.35]); mat.receiveShadow = true;
  const bowl = (x: number, z: number, s: number) => {
    const b = new THREE.Group(); b.position.set(x, 0.30 * s, z); b.scale.setScalar(s); g.add(b);
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.30, 22, 12, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5),
      smat("#8a6844", 0.7)); m.material.side = THREE.DoubleSide; m.castShadow = true; b.add(m);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.295, 0.022, 8, 24), smat("#75562f", 0.7));
    rim.rotation.x = Math.PI / 2; rim.position.y = 0.0; b.add(rim);
    return b;
  };
  bowl(0.80, 1.50, 1.0); bowl(-0.95, 1.35, 0.72);

  // karung tepung — grup berporos di pangkal, dijungkirkan dalam pose
  const sack = new THREE.Group(); sack.position.set(-0.45, 0.62, 1.15); g.add(sack);
  const sackBody = sph(sack, "#c8ad7d", 0.46, [0, -0.28, 0], [0.92, 1.12, 0.92], 1);
  sackBody.castShadow = true;
  cyl(sack, "#a8895a", 0.16, 0.30, 0.30, [0, 0.30, 0]);                          // leher karung
  const tie = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.032, 8, 18), smat("#7a5c33", 0.9));
  tie.rotation.x = Math.PI / 2; tie.position.y = 0.24; sack.add(tie);
  sph(sack, "#b3965f", 0.2, [0.1, -0.52, 0.16], [1.2, 0.5, 1.1]);               // lipatan bawah
  refs.sack = sack;
  // debu tepung terakhir
  refs.dust = [];
  const dustMat = () => smatT("#f3e6c8", 0);
  for (let i = 0; i < 10; i++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.05 + (i % 4) * 0.016, 10, 8), dustMat());
    d.visible = false; g.add(d); refs.dust.push(d);
  }
}

export function buildWorld(scene: THREE.Scene): BisyrRefs {
  const refs: Partial<BisyrRefs> = {};
  buildExterior(scene, refs);
  buildKitchen(scene, refs);

  const man = makeHuman({
    skin: "#c68e5e", robe: "#8d7a5c", robeDark: "#77644a", pants: "#6e5c44",
    hair: "#33261b", patch: true, belt: "#8a6f3f",
  });
  man.root.position.set(40.15, 0, 0.55); man.root.rotation.y = -0.70; // di dapur, menghadap karung & kamera
  scene.add(man.root);
  refs.man = man.refs;

  const bisyr = makeHuman({
    skin: "#bd8757", robe: "#2e5e50", robeDark: "#26503f", pants: "#26503f",
    turban: "#ece1c8", beard: "#c9bda9", belt: "#d9b45c", seated: true,
  });
  bisyr.root.position.set(1.05, 0, -0.35); bisyr.root.rotation.y = -1.26; // menghadap posisi lelaki berlutut
  bisyr.refs.hipG.position.y = 0.98;
  scene.add(bisyr.root);
  refs.bisyr = bisyr.refs;

  // cahaya doa: kerucut + sorot + partikel (di eksterior, di atas posisi lelaki berlutut)
  const coneM = new THREE.Mesh(new THREE.ConeGeometry(1.05, 5.8, 26, 1, true),
    new THREE.MeshBasicMaterial({ color: "#ffedb5", transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
  coneM.position.set(-1.15, 4.3, 0.35); scene.add(coneM);
  refs.cone = coneM;
  const spot = new THREE.SpotLight("#ffe9b0", 0, 30, 0.5, 0.7, 1.2);
  spot.position.set(-1.15, 9.5, 1.4); spot.target.position.set(-1.15, 0.8, 0.35);
  scene.add(spot); scene.add(spot.target); refs.spot = spot;
  refs.motes = [];
  for (let i = 0; i < 22; i++) {
    const m = sphT(scene, "#fff3c4", 0.020 + (i % 5) * 0.007, 0, [0, -10, 0]);
    m.castShadow = false; refs.motes.push(m);
  }
  return refs as BisyrRefs;
}
