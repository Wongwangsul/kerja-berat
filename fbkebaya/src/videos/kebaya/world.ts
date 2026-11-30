import * as THREE from "three";
import { sph, sphT, cyl, cone, smat, smatT } from "../../shared/kit";

// ------------------------------------------------------------------
// Dunia: kios jahit kecil di kota kecil Indonesia — satu set interior
// hangat. Tokoh manusia low-poly halus ber-rig penuh (turunan makeHuman
// Bisyr): lengan berengsel bahu/siku, kaki pinggul/lutut, alis + tiga
// varian mulut, kacamata, sanggul/rambut panjang, air mata, dan lapisan
// kebaya yang bisa ditampilkan untuk adegan penutup.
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
  hipG: THREE.Group;
  spine: THREE.Group;
  headG: THREE.Group;
  browL: THREE.Mesh; browR: THREE.Mesh;
  mouthOpen: THREE.Mesh; mouthLine: THREE.Mesh; mouthSmile: THREE.Mesh;
  eyeL: THREE.Mesh; eyeR: THREE.Mesh;
  shL: THREE.Group; elL: THREE.Group; shR: THREE.Group; elR: THREE.Group;
  palmL: THREE.Mesh; palmR: THREE.Mesh;
  hipL: THREE.Group; kneeL: THREE.Group; hipR: THREE.Group; kneeR: THREE.Group;
  skirt: THREE.Mesh;
  tear: THREE.Mesh;
  kebayaParts: THREE.Object3D[];
}

export interface HumanOpts {
  skin: string; robe: string; robeDark: string; pants: string;
  belt: string;
  bun?: string;        // warna sanggul (abu-abu untuk Mbah Warti)
  longHair?: string;   // warna rambut panjang (Ratna)
  glasses?: boolean;
  kebaya?: { torso: string; skirt: string; sash: string }; // lapisan, awalnya sembunyi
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

  const skirt = cyl(hipG, o.robeDark, 0.40, 0.60, 1.02, [0, -0.46, 0]);
  const spine = new THREE.Group(); hipG.add(spine);
  cyl(spine, o.robe, 0.335, 0.46, 1.02, [0, 0.56, 0]);
  sph(spine, o.robe, 0.36, [0, 1.05, 0], [1.28, 0.60, 0.92]);
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.435, 0.045, 10, 24), smat(o.belt, 0.8));
  belt.rotation.x = Math.PI / 2; belt.position.y = 0.14; belt.castShadow = true; spine.add(belt);
  cyl(spine, o.skin, 0.105, 0.12, 0.18, [0, 1.16, 0]); // leher

  // ---- kepala
  const headG = new THREE.Group(); headG.position.y = 1.24; spine.add(headG);
  sph(headG, o.skin, 0.40, [0, 0.40, 0], [0.94, 1.02, 0.98]);
  sph(headG, o.skin, 0.055, [0, 0.33, 0.395], [0.85, 1.15, 0.9], 0.7); // hidung
  sph(headG, o.skin, 0.075, [0.382, 0.40, 0], [0.35, 0.7, 0.6], 0.8);
  sph(headG, o.skin, 0.075, [-0.382, 0.40, 0], [0.35, 0.7, 0.6], 0.8);
  const eyeL = sph(headG, "#2a1e16", 0.047, [0.145, 0.47, 0.352], [1, 1.15, 0.6], 0.3);
  const eyeR = sph(headG, "#2a1e16", 0.047, [-0.145, 0.47, 0.352], [1, 1.15, 0.6], 0.3);
  sph(headG, "#ffffff", 0.016, [0.158, 0.50, 0.385], [1, 1, 1], 0.2);
  sph(headG, "#ffffff", 0.016, [-0.132, 0.50, 0.385], [1, 1, 1], 0.2);
  const hairCol = o.bun ?? o.longHair ?? "#3a2c22";
  const browGeo = new THREE.BoxGeometry(0.15, 0.03, 0.03);
  const browMat = smat(hairCol, 0.9);
  const browL = new THREE.Mesh(browGeo, browMat); browL.position.set(0.145, 0.60, 0.362); browL.castShadow = false; headG.add(browL);
  const browR = new THREE.Mesh(browGeo, browMat); browR.position.set(-0.145, 0.60, 0.362); browR.castShadow = false; headG.add(browR);
  const mouthOpen = sph(headG, "#59332a", 0.052, [0, 0.155, 0.372], [1.05, 0.4, 0.45], 0.6);
  const mouthLine = box(headG, "#6b4433", 0.11, 0.024, 0.02, [0, 0.165, 0.378]); mouthLine.castShadow = false;
  const smileGeo = new THREE.TorusGeometry(0.085, 0.02, 8, 18, Math.PI);
  const mouthSmile = new THREE.Mesh(smileGeo, smat("#6b4433", 0.7));
  mouthSmile.position.set(0, 0.185, 0.372); mouthSmile.rotation.z = Math.PI; mouthSmile.castShadow = false; headG.add(mouthSmile);
  mouthSmile.visible = false;
  // air mata — digeser pose di pipi kiri tokoh
  const tear = sph(headG, "#cfe4f2", 0.030, [0.175, 0.30, 0.345], [0.8, 1.25, 0.8], 0.15);
  tear.visible = false; tear.castShadow = false;

  if (o.glasses) {
    const gm = smat("#4a3423", 0.4);
    const mkLens = (sx: number) => {
      const t = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.013, 8, 22), gm);
      t.position.set(0.145 * sx, 0.47, 0.375); t.castShadow = false; headG.add(t);
    };
    mkLens(1); mkLens(-1);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.02, 0.02), gm);
    bridge.position.set(0, 0.50, 0.375); bridge.castShadow = false; headG.add(bridge);
  }
  if (o.bun) {
    sph(headG, o.bun, 0.405, [0, 0.475, -0.03], [0.96, 0.84, 1.0], 1);      // rambut atas
    sph(headG, o.bun, 0.165, [0, 0.72, -0.33], [1, 1, 1], 1);               // sanggul
  } else if (o.longHair) {
    sph(headG, o.longHair, 0.408, [0, 0.465, -0.025], [0.96, 0.86, 1.0], 1);
    sph(headG, o.longHair, 0.40, [0, 0.02, -0.30], [0.98, 1.30, 0.55], 1);  // jatuh di punggung
    sph(headG, o.longHair, 0.13, [0.37, 0.16, -0.02], [0.55, 1.5, 0.7], 1); // kunci samping
    sph(headG, o.longHair, 0.13, [-0.37, 0.16, -0.02], [0.55, 1.5, 0.7], 1);
  }

  // ---- lengan
  const mkArm = (side: 1 | -1) => {
    const sh = new THREE.Group(); sh.position.set(0.47 * side, 0.98, 0); spine.add(sh);
    sph(sh, o.robe, 0.155, [0, -0.02, 0], [1, 1.1, 1]);
    const upper = limb(sh, o.robe, 0.125, 0.58, 0.10);
    const el = new THREE.Group(); el.position.y = -0.58; upper.add(el);
    limb(el, o.robe, 0.10, 0.50, 0.085);
    const hand = sph(el, o.skin, 0.092, [0, -0.55, 0.01], [0.85, 1.2, 0.9], 0.75);
    void hand;
    const palm = box(el, o.skin, 0.17, 0.028, 0.20, [0, -0.56, 0.03]); palm.castShadow = false;
    palm.visible = false;
    return { sh, el, palm };
  };
  const aL = mkArm(1), aR = mkArm(-1);

  // ---- kaki
  const mkLeg = (side: 1 | -1) => {
    const hip = new THREE.Group(); hip.position.set(0.175 * side, -0.04, 0); hipG.add(hip);
    const thigh = limb(hip, o.pants, 0.135, 0.70, 0.11);
    const knee = new THREE.Group(); knee.position.y = -0.70; thigh.add(knee);
    limb(knee, o.pants, 0.105, 0.66, 0.09);
    box(knee, "#6e5136", 0.15, 0.075, 0.31, [0, -0.685, 0.055]);
    return { hip, knee };
  };
  const lL = mkLeg(1), lR = mkLeg(-1);

  // ---- lapisan kebaya (Ratna, adegan penutup)
  const kebayaParts: THREE.Object3D[] = [];
  if (o.kebaya) {
    const kt = cyl(spine, o.kebaya.torso, 0.352, 0.478, 1.04, [0, 0.56, 0], undefined as never) as THREE.Mesh;
    void kt;
    const ksh = sph(spine, o.kebaya.torso, 0.375, [0, 1.05, 0], [1.30, 0.62, 0.94]);
    const ksash = new THREE.Mesh(new THREE.TorusGeometry(0.452, 0.05, 10, 24), smat(o.kebaya.sash, 0.7));
    ksash.rotation.x = Math.PI / 2; ksash.position.y = 0.16; ksash.castShadow = true; spine.add(ksash);
    const ksk = cyl(hipG, o.kebaya.skirt, 0.425, 0.635, 1.04, [0, -0.46, 0]);
    for (const p of [kt, ksh, ksash, ksk]) { p.visible = false; kebayaParts.push(p); }
    // lengan kebaya menutupi lengan gaun
    const mkSleeve = (sh: THREE.Group, el: THREE.Group) => {
      const s1 = cyl(sh, o.kebaya!.torso, 0.135, 0.112, 0.58, [0, -0.29, 0]);
      const s2 = cyl(el, o.kebaya!.torso, 0.11, 0.095, 0.50, [0, -0.25, 0]);
      s1.visible = false; s2.visible = false; kebayaParts.push(s1, s2);
    };
    mkSleeve(aL.sh, aL.el); mkSleeve(aR.sh, aR.el);
  }

  const refs: HumanRefs = {
    root, hipG, spine, headG, browL, browR, mouthOpen, mouthLine, mouthSmile,
    eyeL, eyeR, shL: aL.sh, elL: aL.el, shR: aR.sh, elR: aR.el,
    palmL: aL.palm, palmR: aR.palm, hipL: lL.hip, kneeL: lL.knee, hipR: lR.hip, kneeR: lR.knee,
    skirt, tear, kebayaParts,
  };
  return { root, refs };
}

// ------------------------------------------------------------------
export interface KebayaRefs {
  warti: HumanRefs;
  ratna: HumanRefs;
  needle: THREE.Mesh;        // jarum mesin jahit (naik-turun)
  clothWork: THREE.Mesh;     // kain yang sedang dijahit di meja
  bundle: THREE.Group;       // buntelan kain brokat biru (dibawa Ratna)
  photo: THREE.Group;        // kartu foto lama
  scrap: THREE.Mesh;         // sisa kain biru di meja
  lampFlame: THREE.Mesh;
  lampLight: THREE.PointLight;
  doorPanel: THREE.Group;    // daun pintu (dibuka di akhir)
  doorGlow: THREE.Mesh;      // cahaya pagi dari pintu
  shaft: THREE.Mesh;         // berkas cahaya jendela
}

const WOOD = "#7a5230", WOOD_D = "#5f3f24", WALL = "#dcbd8f", WALL_D = "#c8a26d";

export function buildWorld(scene: THREE.Scene): KebayaRefs {
  const refs: Partial<KebayaRefs> = {};
  const g = new THREE.Group(); scene.add(g);

  // lantai + tikar tenun di bawah meja
  const floor = new THREE.Mesh(new THREE.CircleGeometry(40, 44), smat("#a97e4f", 1));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; g.add(floor);
  const mat = box(g, "#b3813f", 3.9, 0.05, 3.1, [-0.1, 0.026, 0.75]); mat.receiveShadow = true;
  box(g, "#8f5f27", 3.9, 0.052, 0.3, [-0.1, 0.027, -0.55]);
  box(g, "#8f5f27", 3.9, 0.052, 0.3, [-0.1, 0.027, 2.05]);
  box(g, "#d9a75a", 3.9, 0.052, 0.16, [-0.1, 0.027, 0.75]);

  // dinding belakang + lis
  box(g, WALL, 13, 5.6, 0.6, [0, 2.8, -2.65]);
  box(g, WALL_D, 13.2, 0.4, 0.8, [0, 5.55, -2.65]);

  // jendela kiri + berkas cahaya
  box(g, WOOD_D, 1.5, 1.7, 0.18, [-2.45, 3.1, -2.30]);
  box(g, "#8fa8bd", 1.28, 1.48, 0.08, [-2.45, 3.1, -2.26]);
  for (let i = -1; i <= 1; i++) box(g, WOOD, 0.09, 1.48, 0.06, [-2.45 + i * 0.42, 3.1, -2.20]);
  box(g, WOOD, 1.28, 0.09, 0.06, [-2.45, 3.1, -2.20]);
  const shaft = new THREE.Mesh(new THREE.ConeGeometry(1.25, 5.2, 20, 1, true),
    new THREE.MeshBasicMaterial({ color: "#ffe9b0", transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide }));
  shaft.position.set(-1.75, 1.9, -1.15); shaft.rotation.z = 0.62; shaft.rotation.x = 0.25; g.add(shaft);
  refs.shaft = shaft;

  // rak kanan berisi gulungan kain warna-warni
  box(g, WOOD_D, 2.4, 0.09, 0.55, [2.35, 2.55, -2.28]);
  box(g, WOOD_D, 2.4, 0.09, 0.55, [2.35, 1.75, -2.28]);
  const rollCols = ["#b84a5e", "#3f7fbf", "#57a047", "#d9a441", "#7a5fb0", "#c96f35"];
  rollCols.forEach((c, i) => {
    cyl(g, c, 0.13, 0.13, 0.95, [1.55 + (i % 3) * 0.72, 2.55 + 0.20, -2.28], [0, 0, Math.PI / 2 - 0.12]);
    cyl(g, rollCols[(i + 3) % 6], 0.13, 0.13, 0.95, [1.55 + (i % 3) * 0.72, 1.75 + 0.20, -2.28], [0, 0, Math.PI / 2 - 0.12]);
  });
  // kain tergantung di dinding kiri
  box(g, "#b84a5e", 0.85, 1.6, 0.05, [-3.6, 2.6, -2.30]);
  box(g, "#3f7fbf", 0.85, 1.35, 0.05, [-2.62 - 0.98, 2.48, -2.30]);

  // pintu di dinding kanan-belakang: kusen + daun berporos + cahaya
  box(g, WOOD_D, 0.18, 3.2, 0.24, [2.28, 1.6, -2.32]);
  box(g, WOOD_D, 0.18, 3.2, 0.24, [3.94, 1.6, -2.32]);
  box(g, WOOD_D, 1.84, 0.18, 0.24, [3.11, 3.28, -2.32]);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 3.1),
    new THREE.MeshBasicMaterial({ color: "#fff3cf", transparent: true, opacity: 0.12 }));
  glow.position.set(3.11, 1.58, -2.40); g.add(glow); refs.doorGlow = glow;
  const doorG = new THREE.Group(); doorG.position.set(2.40, 0, -2.28); g.add(doorG);
  const panel = box(doorG, WOOD, 1.44, 3.06, 0.09, [0.72, 1.55, 0]);
  box(doorG, WOOD_D, 1.30, 0.13, 0.11, [0.72, 2.42, 0.01]);
  box(doorG, WOOD_D, 1.30, 0.13, 0.11, [0.72, 0.72, 0.01]);
  panel.castShadow = true;
  refs.doorPanel = doorG;

  // ---- meja jahit + mesin + bangku
  box(g, WOOD, 1.7, 0.08, 0.95, [-0.45, 0.96, 1.02]);                    // daun meja (atas y=1.00)
  for (const [lx, lz] of [[-1.18, 0.68], [0.28, 0.68], [-1.18, 1.36], [0.28, 1.36]])
    box(g, WOOD_D, 0.09, 0.92, 0.09, [lx, 0.46, lz]);
  // mesin jahit
  const mach = new THREE.Group(); mach.position.set(-0.45, 1.00, 1.08); g.add(mach);
  box(mach, "#4a4642", 0.62, 0.07, 0.30, [0, 0.035, 0]);
  box(mach, "#57534c", 0.11, 0.34, 0.16, [-0.24, 0.24, 0]);
  box(mach, "#57534c", 0.52, 0.11, 0.14, [0.0, 0.40, 0]);
  box(mach, "#57534c", 0.10, 0.30, 0.13, [0.22, 0.25, 0]);
  cyl(mach, "#8a2f3d", 0.035, 0.035, 0.09, [-0.05, 0.50, 0], [0, 0, 0]); // gulungan benang merah
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.02, 8, 20), smat("#2c2a28", 0.5));
  wheel.position.set(-0.33, 0.40, 0); wheel.rotation.y = Math.PI / 2; wheel.castShadow = true; mach.add(wheel);
  const needle = cyl(mach, "#c9c9c9", 0.012, 0.012, 0.17, [0.22, 0.16, 0.02], [0, 0, 0]);
  needle.castShadow = false; refs.needle = needle;
  // kain yang dijahit + kain lipat + sisa kain biru
  const clothWork = box(g, "#33549e", 0.52, 0.025, 0.40, [-0.22, 1.015, 1.16], [0, 0.15, 0], 0.85);
  clothWork.castShadow = false; refs.clothWork = clothWork;
  box(g, "#d9d3c3", 0.4, 0.09, 0.3, [-1.0, 1.045, 0.85], [0, 0.3, 0]);
  box(g, "#a84a5e", 0.36, 0.07, 0.28, [-1.02, 1.125, 0.86], [0, -0.2, 0]);
  const scrap = box(g, "#33549e", 0.30, 0.02, 0.22, [-0.88, 1.01, 1.28], [0, 0.5, 0], 0.85);
  scrap.castShadow = false; refs.scrap = scrap;
  // bangku Mbah Warti
  cyl(g, WOOD_D, 0.30, 0.30, 0.07, [-0.45, 0.60, 0.28]);
  cyl(g, WOOD_D, 0.05, 0.07, 0.56, [-0.45, 0.28, 0.28]);

  // lampu minyak di meja sisi kiri + cahaya hangat
  sph(g, "#7c5a30", 0.15, [-1.55, 1.05, 1.30], [1.25, 0.5, 1.25], 0.6);
  const flame = sph(g, "#ffca6a", 0.052, [-1.55, 1.20, 1.30], [0.8, 1.5, 0.8], 0.3);
  (flame.material as THREE.MeshStandardMaterial).emissive = new THREE.Color("#ff9d2e");
  (flame.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.6;
  refs.lampFlame = flame;
  const lampLight = new THREE.PointLight("#ffb45e", 2.0, 8, 1.8);
  lampLight.position.set(-1.55, 1.55, 1.30); scene.add(lampLight);
  refs.lampLight = lampLight;

  // pot tanaman di dekat pintu + keranjang
  sph(g, "#a5673a", 0.24, [4.35, 0.22, -1.95], [1, 0.9, 1]);
  sph(g, "#3f7d3a", 0.34, [4.35, 0.62, -1.95], [1.1, 0.8, 1.1]);
  cyl(g, "#b08a4e", 0.30, 0.24, 0.42, [-2.9, 0.21, 0.9]);

  // ---- buntelan kain brokat biru (dibawa Ratna)
  const bundle = new THREE.Group(); g.add(bundle);
  const bb = sph(bundle, "#33549e", 0.30, [0, 0, 0], [1.15, 0.78, 0.9], 0.85); bb.castShadow = true;
  sph(bundle, "#2a468a", 0.20, [0.16, 0.10, 0.10], [1.1, 0.7, 0.9], 0.85);
  const tie = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.028, 8, 20), smat("#d9b45c", 0.8));
  tie.rotation.x = Math.PI / 2 - 0.2; bundle.add(tie);
  refs.bundle = bundle;

  // ---- kartu foto lama: ibu muda menggendong bayi biru (abstrak)
  const photo = new THREE.Group(); g.add(photo);
  box(photo, "#efe6d0", 0.36, 0.46, 0.018, [0, 0, 0], [0, 0, 0], 0.9);
  box(photo, "#a98d5f", 0.29, 0.36, 0.006, [0, 0.01, 0.013], [0, 0, 0], 0.9);
  sph(photo, "#c68e5e", 0.055, [-0.03, 0.09, 0.022], [1, 1, 1], 0.7);      // kepala ibu
  sph(photo, "#7a4a3a", 0.085, [-0.03, -0.03, 0.018], [1.1, 1.15, 0.6], 0.9); // tubuh ibu
  sph(photo, "#33549e", 0.062, [0.055, -0.045, 0.026], [1.15, 0.85, 0.7], 0.85); // bayi biru
  sph(photo, "#d9a06b", 0.032, [0.055, 0.015, 0.028], [1, 1, 1], 0.7);      // kepala bayi
  photo.traverse((m) => { if (m instanceof THREE.Mesh) m.castShadow = false; });
  photo.scale.setScalar(1.15);
  refs.photo = photo;

  // ---- tokoh
  const warti = makeHuman({
    skin: "#c68e5e", robe: "#7a4a3a", robeDark: "#63392c", pants: "#4a3630",
    belt: "#8a6f3f", bun: "#b9b0a4", glasses: true,
  });
  warti.root.position.set(-0.45, 0, 0.30); warti.root.rotation.y = 0.22;
  scene.add(warti.root);
  refs.warti = warti.refs;

  const ratna = makeHuman({
    skin: "#d9a06b", robe: "#d98a94", robeDark: "#c2737f", pants: "#a85f68",
    belt: "#e8c87a", longHair: "#2e2019",
    kebaya: { torso: "#33549e", skirt: "#2a468a", sash: "#d9b45c" },
  });
  ratna.root.position.set(1.05, 0, 0.95); ratna.root.rotation.y = -1.02;
  scene.add(ratna.root);
  refs.ratna = ratna.refs;

  return refs as KebayaRefs;
}
