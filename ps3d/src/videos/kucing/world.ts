import * as THREE from "three";
import {
  sph, cone, cyl, smat,
  groundDisc, makeSparkles, makeEyes, makeClouds, makeTree, makeBush,
  makeFlowers, makeGrassTufts, rng,
} from "../../shared/kit";

export interface CatRefs {
  cat: THREE.Group; catBodyG: THREE.Group; catHeadG: THREE.Group;
  catJawG: THREE.Group; catEarL: THREE.Group; catEarR: THREE.Group;
  catTailG: THREE.Group; catWhiskL: THREE.Group; catWhiskR: THREE.Group;
  catEyeL: THREE.Mesh; catEyeR: THREE.Mesh;
  dog: THREE.Group; dogBodyG: THREE.Group; dogHeadG: THREE.Group;
  dogJawG: THREE.Group; dogEarL: THREE.Group; dogEarR: THREE.Group;
  dogTailG: THREE.Group;
  dogEyeL: THREE.Mesh; dogEyeR: THREE.Mesh;
  hen: THREE.Group; henBodyG: THREE.Group; henHeadG: THREE.Group;
  henJawG: THREE.Group; henWingL: THREE.Group; henWingR: THREE.Group;
  henTailG: THREE.Group; henCombG: THREE.Group;
  henEyeL: THREE.Mesh; henEyeR: THREE.Mesh;
  chick1: THREE.Group; chick2: THREE.Group;
  ballG: THREE.Group; ballMesh: THREE.Mesh;
  threadG: THREE.Group; nestThreadG: THREE.Group; nestG: THREE.Group;
  bushG: THREE.Group; clouds: THREE.Group[]; sparkles: THREE.Group;
  sunMesh: THREE.Mesh; flowers: THREE.Group[]; butterfly1: THREE.Group;
  butterfly2: THREE.Group;
}

const CAT_ORANGE = "#e8913a";
const CAT_DARK = "#c96f1e";
const CAT_CREAM = "#f6e3c2";
const DOG_BROWN = "#8a5a36";
const DOG_DARK = "#6e4526";
const DOG_CREAM = "#e8d3ae";
const HEN_WHITE = "#f7f5ee";
const HEN_GREY = "#c9c4b4";
const HEN_RED = "#d43a2e";
const HEN_ORANGE = "#f08a1d";
const CHICK_YELLOW = "#f7d54d";
const THREAD_RED = "#d42a2a";
const THREAD_DARK = "#a81f1f";

// ---------------------------------------------------------------- Miko (kucing oranye)
function buildCat(): {
  root: THREE.Group;
  refs: Pick<CatRefs, "catBodyG" | "catHeadG" | "catJawG" | "catEarL" | "catEarR" | "catTailG" | "catWhiskL" | "catWhiskR" | "catEyeL" | "catEyeR">;
} {
  const cat = new THREE.Group();
  const catBodyG = new THREE.Group();
  catBodyG.position.set(0, 0.42, 0);
  cat.add(catBodyG);

  // badan oranye membulat, dada krem di depan (+x)
  sph(catBodyG, CAT_ORANGE, 0.42, [0, 0, 0], [1.5, 0.9, 0.85]);
  sph(catBodyG, CAT_CREAM, 0.34, [0.16, -0.1, 0], [1.3, 0.75, 0.75]);
  // belang punggung: 3 garis oranye gelap pipih
  sph(catBodyG, CAT_DARK, 0.1, [-0.15, 0.32, 0], [1.6, 0.35, 0.9], 0.7).castShadow = false;
  sph(catBodyG, CAT_DARK, 0.1, [-0.32, 0.28, 0], [1.4, 0.35, 0.9], 0.7).castShadow = false;
  sph(catBodyG, CAT_DARK, 0.09, [0.02, 0.34, 0], [1.5, 0.35, 0.9], 0.7).castShadow = false;

  // kepala + moncong krem + hidung merah muda
  const catHeadG = new THREE.Group();
  catHeadG.position.set(0.55, 0.28, 0);
  catBodyG.add(catHeadG);
  sph(catHeadG, CAT_ORANGE, 0.3, [0, 0, 0], [1.0, 1.0, 0.95]);
  sph(catHeadG, CAT_CREAM, 0.16, [0.2, -0.08, 0], [1.1, 0.8, 0.9]);
  sph(catHeadG, "#e86a8a", 0.055, [0.36, -0.02, 0], [1, 0.85, 0.9], 0.5);
  // belang dahi
  sph(catHeadG, CAT_DARK, 0.06, [0.05, 0.28, 0], [1.4, 0.3, 0.8], 0.7).castShadow = false;
  const { eyeL, eyeR } = makeEyes(catHeadG, 0.18, 0.1, 0.19, 0.06);
  // rahang bawah (bicara)
  const catJawG = new THREE.Group();
  catJawG.position.set(0.24, -0.2, 0);
  catHeadG.add(catJawG);
  sph(catJawG, CAT_CREAM, 0.09, [0.06, -0.02, 0], [1.4, 0.5, 0.8]);

  // telinga tegak: cone oranye + inner pink, pivot di pangkal (follow-through)
  const makeEar = (z: number) => {
    const g = new THREE.Group();
    g.position.set(-0.02, 0.26, z);
    g.rotation.x = z > 0 ? -0.18 : 0.18;
    catHeadG.add(g);
    cone(g, CAT_ORANGE, 0.13, 0.3, [0, 0.12, 0]);
    cone(g, "#f2a0a8", 0.075, 0.18, [0.01, 0.1, 0]);
    return g;
  };
  const catEarL = makeEar(0.17);
  const catEarR = makeEar(-0.17);

  // kumis JELAS: 3 helai tipis per sisi, pivot di moncong (follow-through)
  const makeWhiskers = (z: number) => {
    const g = new THREE.Group();
    g.position.set(0.3, -0.06, z);
    catHeadG.add(g);
    [[0.08, 0.1], [0.0, 0.0], [-0.08, -0.1]].forEach(([dy, dz]) => {
      cyl(g, "#f4efe2", 0.012, 0.012, 0.5, [0.22, dy, dz + (z > 0 ? 0.05 : -0.05)], [0, 0, z > 0 ? -1.25 : -1.25]);
    });
    return g;
  };
  const catWhiskL = makeWhiskers(0.13);
  const catWhiskR = makeWhiskers(-0.13);

  // kaki kecil: 4 silinder pendek + telapak
  [[0.38, 0.16], [0.38, -0.16], [-0.38, 0.16], [-0.38, -0.16]].forEach(([x, z]) => {
    cyl(catBodyG, CAT_ORANGE, 0.07, 0.08, 0.3, [x, -0.32, z]);
    sph(catBodyG, CAT_CREAM, 0.07, [x, -0.46, z], [1.2, 0.6, 1.1], 0.6);
  });

  // ekor: rantai 3 bola melengkung ke atas, pivot di pangkal (follow-through)
  const catTailG = new THREE.Group();
  catTailG.position.set(-0.6, 0.12, 0);
  catBodyG.add(catTailG);
  sph(catTailG, CAT_ORANGE, 0.13, [-0.1, 0.08, 0], [1.4, 0.9, 0.9]);
  sph(catTailG, CAT_ORANGE, 0.12, [-0.24, 0.28, 0], [1.2, 1.1, 0.9]);
  sph(catTailG, CAT_CREAM, 0.1, [-0.3, 0.48, 0], [1, 1.1, 0.9]);

  return { root: cat, refs: { catBodyG, catHeadG, catJawG, catEarL, catEarR, catTailG, catWhiskL, catWhiskR, catEyeL: eyeL, catEyeR: eyeR } };
}

// ---------------------------------------------------------------- Bono (anjing cokelat, telinga panjang)
function buildDog(): {
  root: THREE.Group;
  refs: Pick<CatRefs, "dogBodyG" | "dogHeadG" | "dogJawG" | "dogEarL" | "dogEarR" | "dogTailG" | "dogEyeL" | "dogEyeR">;
} {
  const dog = new THREE.Group();
  const dogBodyG = new THREE.Group();
  dogBodyG.position.set(0, 0.5, 0);
  dog.add(dogBodyG);

  // badan cokelat memanjang, dada krem
  sph(dogBodyG, DOG_BROWN, 0.5, [0, 0, 0], [1.6, 0.95, 0.9]);
  sph(dogBodyG, DOG_CREAM, 0.4, [0.2, -0.14, 0], [1.4, 0.75, 0.8]);
  sph(dogBodyG, DOG_DARK, 0.36, [-0.5, 0.1, 0], [1.3, 0.8, 0.85]);

  // kepala + moncong panjang + hidung gelap
  const dogHeadG = new THREE.Group();
  dogHeadG.position.set(0.72, 0.3, 0);
  dogBodyG.add(dogHeadG);
  sph(dogHeadG, DOG_BROWN, 0.34, [0, 0, 0], [1.05, 1, 0.95]);
  sph(dogHeadG, DOG_CREAM, 0.2, [0.3, -0.1, 0], [1.4, 0.8, 0.9]);
  sph(dogHeadG, "#2e2018", 0.08, [0.52, -0.04, 0], [1, 0.85, 0.9], 0.5);
  const { eyeL, eyeR } = makeEyes(dogHeadG, 0.2, 0.12, 0.22, 0.065);
  // rahang bawah (bicara)
  const dogJawG = new THREE.Group();
  dogJawG.position.set(0.3, -0.26, 0);
  dogHeadG.add(dogJawG);
  sph(dogJawG, DOG_CREAM, 0.12, [0.06, -0.02, 0], [1.4, 0.5, 0.85]);

  // TELINGA PANJANG menjuntai: pivot di atas kepala, pipih memanjang ke bawah
  // (follow-through — berayun menyusul gerak kepala)
  const makeEar = (z: number) => {
    const g = new THREE.Group();
    g.position.set(0.02, 0.28, z);
    dogHeadG.add(g);
    sph(g, DOG_DARK, 0.2, [0, -0.3, 0], [0.9, 1.9, 0.35]);
    sph(g, DOG_BROWN, 0.14, [0.02, -0.28, 0], [0.9, 1.7, 0.3]);
    return g;
  };
  const dogEarL = makeEar(0.3);
  const dogEarR = makeEar(-0.3);

  // kaki kokoh + telapak krem
  [[0.45, 0.18], [0.45, -0.18], [-0.45, 0.18], [-0.45, -0.18]].forEach(([x, z]) => {
    cyl(dogBodyG, DOG_BROWN, 0.09, 0.1, 0.36, [x, -0.4, z]);
    sph(dogBodyG, DOG_CREAM, 0.09, [x, -0.56, z], [1.2, 0.6, 1.1], 0.6);
  });

  // ekor melengkung ke atas, pivot di pangkal (mengibas)
  const dogTailG = new THREE.Group();
  dogTailG.position.set(-0.78, 0.18, 0);
  dogBodyG.add(dogTailG);
  sph(dogTailG, DOG_BROWN, 0.14, [-0.12, 0.12, 0], [1.4, 0.9, 0.9]);
  sph(dogTailG, DOG_DARK, 0.11, [-0.28, 0.32, 0], [1.2, 1.1, 0.9]);

  return { root: dog, refs: { dogBodyG, dogHeadG, dogJawG, dogEarL, dogEarR, dogTailG, dogEyeL: eyeL, dogEyeR: eyeR } };
}

// ---------------------------------------------------------------- Cici (ayam putih, jambul merah)
function buildHen(): {
  root: THREE.Group;
  refs: Pick<CatRefs, "henBodyG" | "henHeadG" | "henJawG" | "henWingL" | "henWingR" | "henTailG" | "henCombG" | "henEyeL" | "henEyeR">;
} {
  const hen = new THREE.Group();
  const henBodyG = new THREE.Group();
  henBodyG.position.set(0, 0.45, 0);
  hen.add(henBodyG);

  // badan putih bentuk telur, perut krem
  sph(henBodyG, HEN_WHITE, 0.36, [0, 0, 0], [1.15, 1.25, 0.95]);
  sph(henBodyG, "#efe8d2", 0.28, [0.1, -0.18, 0], [1.1, 0.8, 0.85]);

  // kepala + paruh oranye + pial merah
  const henHeadG = new THREE.Group();
  henHeadG.position.set(0.28, 0.42, 0);
  henBodyG.add(henHeadG);
  sph(henHeadG, HEN_WHITE, 0.24, [0, 0, 0], [1.05, 1, 0.95]);
  cone(henHeadG, HEN_ORANGE, 0.07, 0.26, [0.3, -0.02, 0], [0, 0, -Math.PI / 2]);
  sph(henHeadG, HEN_RED, 0.07, [0.16, -0.16, 0], [1, 1.3, 0.7], 0.5);
  const { eyeL, eyeR } = makeEyes(henHeadG, 0.14, 0.08, 0.16, 0.05);
  // rahang bawah / paruh bawah (bicara)
  const henJawG = new THREE.Group();
  henJawG.position.set(0.22, -0.14, 0);
  henHeadG.add(henJawG);
  sph(henJawG, HEN_ORANGE, 0.06, [0.06, -0.02, 0], [1.5, 0.45, 0.7]);

  // JAMBUL MERAH: 3 bola kecil di atas kepala, pivot (follow-through)
  const henCombG = new THREE.Group();
  henCombG.position.set(-0.02, 0.2, 0);
  henHeadG.add(henCombG);
  sph(henCombG, HEN_RED, 0.07, [0, 0.06, 0], [1, 1.2, 0.8], 0.5);
  sph(henCombG, HEN_RED, 0.06, [-0.08, 0.04, 0.05], [1, 1.2, 0.8], 0.5);
  sph(henCombG, HEN_RED, 0.06, [-0.08, 0.04, -0.05], [1, 1.2, 0.8], 0.5);

  // sayap putih pipih di sisi badan, pivot di bahu (mengepak ringan)
  const makeWing = (z: number) => {
    const g = new THREE.Group();
    g.position.set(-0.02, 0.08, z);
    henBodyG.add(g);
    sph(g, HEN_WHITE, 0.22, [0, 0, z > 0 ? 0.22 : -0.22], [1.5, 0.9, 0.3]);
    sph(g, HEN_GREY, 0.14, [-0.12, -0.02, z > 0 ? 0.26 : -0.26], [1.4, 0.8, 0.25]);
    return g;
  };
  const henWingL = makeWing(0.3);
  const henWingR = makeWing(-0.3);

  // ekor: kipas 3 bulu putih-abu mengarah ke atas-belakang
  const henTailG = new THREE.Group();
  henTailG.position.set(-0.38, 0.12, 0);
  henBodyG.add(henTailG);
  sph(henTailG, HEN_WHITE, 0.16, [-0.16, 0.18, 0], [1.6, 1.1, 0.4]);
  sph(henTailG, HEN_GREY, 0.13, [-0.2, 0.14, 0.14], [1.5, 1.0, 0.35]);
  sph(henTailG, HEN_GREY, 0.13, [-0.2, 0.14, -0.14], [1.5, 1.0, 0.35]);

  // kaki oranye tipis + telapak pipih
  cyl(henBodyG, HEN_ORANGE, 0.03, 0.03, 0.24, [0.06, -0.5, 0.1]);
  cyl(henBodyG, HEN_ORANGE, 0.03, 0.03, 0.24, [0.06, -0.5, -0.1]);
  sph(henBodyG, HEN_ORANGE, 0.07, [0.1, -0.62, 0.1], [1.5, 0.4, 1.1], 0.6);
  sph(henBodyG, HEN_ORANGE, 0.07, [0.1, -0.62, -0.1], [1.5, 0.4, 1.1], 0.6);

  return { root: hen, refs: { henBodyG, henHeadG, henJawG, henWingL, henWingR, henTailG, henCombG, henEyeL: eyeL, henEyeR: eyeR } };
}

// ---------------------------------------------------------------- anak ayam kecil (kuning, s5)
function buildChick(): THREE.Group {
  const g = new THREE.Group();
  sph(g, CHICK_YELLOW, 0.16, [0, 0.16, 0], [1, 1, 0.95]);
  sph(g, CHICK_YELLOW, 0.12, [0.1, 0.36, 0], [1, 1, 0.95]);
  cone(g, HEN_ORANGE, 0.035, 0.1, [0.24, 0.35, 0], [0, 0, -Math.PI / 2]);
  sph(g, "#241d1a", 0.028, [0.16, 0.4, 0.08], [1, 1, 1], 0.25);
  sph(g, "#241d1a", 0.028, [0.16, 0.4, -0.08], [1, 1, 1], 0.25);
  sph(g, HEN_ORANGE, 0.045, [0.08, 0.01, 0.06], [1.4, 0.4, 1], 0.6);
  sph(g, HEN_ORANGE, 0.045, [0.08, 0.01, -0.06], [1.4, 0.4, 1], 0.6);
  return g;
}

// ---------------------------------------------------------------- benang merah: gulungan + jejak + lilitan sarang
function buildThread(scene: THREE.Object3D): { ballG: THREE.Group; ballMesh: THREE.Mesh; threadG: THREE.Group; nestThreadG: THREE.Group } {
  // gulungan benang: bola merah + 3 lilitan torus gelap + ujung lepas
  const ballG = new THREE.Group();
  scene.add(ballG);
  const ballMesh = sph(ballG, THREAD_RED, 0.42, [0, 0, 0], [1, 1, 1], 0.75);
  [[0, 0, 0], [0.5, 0.3, 0.2], [-0.4, -0.5, 0.3]].forEach(([rx, ry, rz], i) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.028, 10, 40), smat(THREAD_DARK, 0.8));
    ring.position.set(0, 0, 0);
    ring.rotation.set(rx + i * 0.4, ry, rz);
    ring.castShadow = true;
    ballG.add(ring);
  });
  // ujung benang lepas dari gulungan
  const endCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.3, 0.1, 0.3),
    new THREE.Vector3(0.7, 0.02, 0.6),
    new THREE.Vector3(1.1, 0.02, 0.5),
  ]);
  const endTube = new THREE.Mesh(new THREE.TubeGeometry(endCurve, 16, 0.03, 8), smat(THREAD_RED, 0.8));
  endTube.castShadow = true;
  ballG.add(endTube);

  // jejak benang melintasi kebun: teras -> kebun -> semak (tube merah di tanah)
  // dua titik pertama di atas lantai teras (y 0,32), sisanya di rumput (y 0,05)
  const trailPts: [number, number, number][] = [
    [-5.0, 0.32, 1.0], [-3.6, 0.32, 1.35], [-2.2, 0.05, 0.7], [-0.8, 0.05, 1.1],
    [0.6, 0.05, 0.5], [2.0, 0.05, 0.9], [3.4, 0.05, 0.2], [4.8, 0.05, -0.5],
    [6.0, 0.05, -1.4], [7.0, 0.05, -2.0], [7.3, 0.05, -2.1],
  ];
  const threadG = new THREE.Group();
  scene.add(threadG);
  const curve = new THREE.CatmullRomCurve3(trailPts.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 120, 0.035, 8), smat(THREAD_RED, 0.8));
  tube.castShadow = true; tube.receiveShadow = true;
  threadG.add(tube);
  // simpul kecil di 3 titik jejak (benang berbelit) supaya jejak terbaca
  [[-2.2, 0.7], [2.0, 0.9], [4.8, -0.5]].forEach(([x, z]) => {
    const knot = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.04, 8, 20), smat(THREAD_DARK, 0.8));
    knot.position.set(x, 0.06, z);
    knot.rotation.x = -Math.PI / 2;
    knot.castShadow = true;
    threadG.add(knot);
  });

  // lilitan benang melingkari sarang (s5) + benang naik dari tanah ke sarang
  const nestThreadG = new THREE.Group();
  nestThreadG.position.set(7.6, 0.95, -0.9);
  scene.add(nestThreadG);
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.04, 10, 40), smat(THREAD_RED, 0.8));
  loop.rotation.x = -Math.PI / 2 + 0.12;
  loop.castShadow = true;
  nestThreadG.add(loop);
  const loop2 = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.035, 10, 40), smat(THREAD_DARK, 0.8));
  loop2.rotation.x = -Math.PI / 2 - 0.1;
  loop2.position.y = 0.1;
  nestThreadG.add(loop2);
  // benang naik dari pangkal semak ke sarang (koordinat lokal nestThreadG)
  const climbCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, -0.9, -1.2),
    new THREE.Vector3(0.05, -0.45, -0.7),
    new THREE.Vector3(0.0, -0.05, -0.15),
  ]);
  const climbTube = new THREE.Mesh(new THREE.TubeGeometry(climbCurve, 16, 0.035, 8), smat(THREAD_RED, 0.8));
  climbTube.castShadow = true;
  nestThreadG.add(climbTube);

  return { ballG, ballMesh, threadG, nestThreadG };
}

// ---------------------------------------------------------------- kupu-kupu kecil (lingkungan hidup)
function buildButterfly(color: string): THREE.Group {
  const g = new THREE.Group();
  sph(g, color, 0.09, [0, 0, 0.1], [1.2, 0.7, 0.25], 0.5).castShadow = false;
  sph(g, color, 0.09, [0, 0, -0.1], [1.2, 0.7, 0.25], 0.5).castShadow = false;
  sph(g, "#3a2a26", 0.03, [0.02, 0, 0], [1.6, 0.7, 0.7], 0.5).castShadow = false;
  return g;
}

// ---------------------------------------------------------------- world
export function buildWorld(scene: THREE.Scene): CatRefs {
  const g = scene as unknown as THREE.Group;

  // kebun hijau: cakram rumput jenuh cerah + bercak hijau
  groundDisc(g, "#58a447");
  const patchCols = ["#4c9440", "#63b84a", "#529e42"];
  [[-3, -3.5], [3, -4.5], [6, 1.5], [-1, 3.5], [8, -5.5], [-8, -3]].forEach(([x, z], i) => {
    const m = sph(g, patchCols[i % 3], 1.4, [x, 0.01, z], [1.7, 0.06, 1.2], 1);
    m.castShadow = false;
  });

  // ---- teras rumah (kiri): lantai kayu bulat + dinding + pintu + jendela
  const deck = cyl(g, "#a9743f", 3.4, 3.5, 0.22, [-6.5, 0.11, 0.5]);
  deck.scale.set(1, 1, 0.9);
  const deckTop = cyl(g, "#c08a52", 3.2, 3.2, 0.08, [-6.5, 0.24, 0.5]);
  deckTop.scale.set(1, 1, 0.9);
  // dinding rumah melengkung (silinder pipih krem) di belakang teras
  const wall = cyl(g, "#f2e3c8", 5.0, 5.0, 5.0, [-7.0, 2.5, -9.5]);
  wall.scale.set(1.25, 1, 0.35);
  // atap: setengah bola pipih cokelat di atas dinding
  sph(g, "#b06a3a", 2.6, [-7.0, 5.0, -9.5], [1.6, 0.55, 0.7], 0.9).castShadow = false;
  // pintu lengkung cokelat (cakram menghadap kamera) + kenop
  // dinding depan di z -7,75 — pintu/jendela menempel sedikit di depannya
  const door = cyl(g, "#7a4a26", 1.0, 1.0, 0.14, [-7.9, 1.0, -7.6], [Math.PI / 2, 0, 0]);
  sph(g, "#7a4a26", 1.0, [-7.9, 1.9, -7.6], [1, 0.7, 0.25], 0.9);
  const doorRing = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.08, 10, 40), smat("#5a3a1e", 0.9));
  doorRing.position.set(-7.9, 1.35, -7.55);
  doorRing.castShadow = true;
  g.add(doorRing);
  sph(g, "#f2c14e", 0.09, [-7.35, 1.0, -7.45], [1, 1, 1], 0.4);
  // jendela bundar: cincin + kaca biru + palang
  const winRing = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.09, 10, 32), smat("#7a4a26", 0.9));
  winRing.position.set(-4.9, 2.7, -7.6);
  winRing.castShadow = true;
  g.add(winRing);
  sph(g, "#a8d8f0", 0.52, [-4.9, 2.7, -7.65], [1, 1, 0.3], 0.3).castShadow = false;
  cyl(g, "#7a4a26", 0.04, 0.04, 1.0, [-4.9, 2.7, -7.55], [0, 0, 0]).castShadow = false;
  cyl(g, "#7a4a26", 0.04, 0.04, 1.0, [-4.9, 2.7, -7.55], [Math.PI / 2, 0, 0]).castShadow = false;

  // pot bunga di teras (2)
  [[-8.6, -0.8], [-4.6, -1.2]].forEach(([x, z]) => {
    cyl(g, "#c96a3a", 0.32, 0.24, 0.5, [x, 0.5, z]);
    sph(g, "#3f9e4d", 0.34, [x, 0.85, z], [1, 0.8, 1]);
    sph(g, "#e86a8a", 0.09, [x + 0.12, 1.05, z + 0.08], [1, 0.8, 1], 0.6);
    sph(g, "#f2c14e", 0.09, [x - 0.12, 1.02, z - 0.06], [1, 0.8, 1], 0.6);
  });

  // ---- kebun: pohon, semak, bunga, rumput
  makeTree(g, -1.5, -6.5, 1.15);
  makeTree(g, 4.5, -7.0, 1.3);
  makeTree(g, 10.5, -6.0, 1.0);
  const bushSpots: [number, number, number][] = [
    [-3.5, -4.5, 1.0], [1.5, -5.0, 1.2], [5.5, -5.5, 1.0], [-11.5, 2.0, 0.9],
    [11.5, 1.5, 1.1], [11.0, -2.5, 0.9], [-9.5, -3.5, 1.0], [8.5, -4.8, 1.1],
  ];
  bushSpots.forEach(([x, z, s]) => makeBush(g, x, z, s));
  // bunga di kebun (hindari koridor jejak benang z -1.5..1.5 di x -5..7)
  const flowers = makeFlowers(g, 46, 77, -4, 7, -5.5, 3.5, (x, z) => z > -1.6 && z < 1.6 && x > -5.2 && x < 7.2);
  makeGrassTufts(g, 60, 91, -9, 10, -6, 4);

  // batu pijakan di sepanjang jejak benang (di luar lantai teras)
  [[-3.0, 1.0], [-1.4, 0.9], [1.3, 0.7], [4.1, -0.15], [6.4, -1.8]].forEach(([x, z]) => {
    const s = sph(g, "#cfd4cd", 0.42, [x, 0.03, z], [1.3, 0.18, 1.0], 0.7);
    s.castShadow = false;
  });

  // ---- semak besar + sarang kecil (kanan, penanda s5)
  const bushG = new THREE.Group();
  bushG.position.set(7.6, 0, -2.6);
  g.add(bushG);
  sph(bushG, "#2f7a33", 1.5, [0, 0.7, 0], [1.3, 0.9, 1.1]);
  sph(bushG, "#359046", 1.1, [1.0, 0.5, 0.4], [1.2, 0.85, 1]);
  sph(bushG, "#3f9e4d", 1.0, [-1.0, 0.55, -0.3], [1.2, 0.85, 1]);
  sph(bushG, "#2f7a33", 0.9, [0.2, 1.4, -0.2], [1.1, 0.8, 1]);
  sph(bushG, "#49ac57", 0.7, [-0.6, 1.1, 0.5], [1, 0.8, 1]);

  // sarang kecil di depan semak, TERANGKAT di muka semak (y 0,95) supaya
  // terbaca di atas kepala tokoh yang berdiri di depannya
  const nestG = new THREE.Group();
  nestG.position.set(7.6, 0.9, -0.9);
  g.add(nestG);
  const nestRing = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.13, 12, 32), smat("#8a5a36", 1));
  nestRing.rotation.x = -Math.PI / 2;
  nestRing.castShadow = true; nestRing.receiveShadow = true;
  nestG.add(nestRing);
  sph(nestG, "#d9c8a8", 0.45, [0, 0.02, 0], [1, 0.35, 1], 1).castShadow = false;
  // ranting: 8 silinder tipis melingkar di tepi sarang
  const tr = rng(23);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + tr() * 0.3;
    const twig = cyl(nestG, "#6e4526", 0.03, 0.03, 0.7, [Math.cos(a) * 0.55, 0.08, Math.sin(a) * 0.55], [Math.PI / 2 + 0.25, 0, a]);
    twig.castShadow = false;
  }

  // kupu-kupu (2, lingkungan hidup)
  const butterfly1 = buildButterfly("#f2a0c0");
  butterfly1.position.set(-1, 1.6, 0.5);
  g.add(butterfly1);
  const butterfly2 = buildButterfly("#f2c14e");
  butterfly2.position.set(3.5, 1.4, -1.0);
  g.add(butterfly2);

  // awan + matahari
  const clouds = makeClouds(g, [
    [-10, 6.7, -16, 1.4], [5, 7.5, -19, 1.7], [14, 6.3, -14, 1.1], [-20, 7.2, -18, 1.5],
  ]);
  const sunMesh = new THREE.Mesh(new THREE.SphereGeometry(1.6, 24, 18),
    new THREE.MeshBasicMaterial({ color: "#ffd94d" }));
  sunMesh.position.set(-13.5, 7.9, -24);
  g.add(sunMesh);

  // kilau penutup di atas sarang (s5 klimaks)
  const sparkles = makeSparkles(g, [
    [7.6, 2.0, -0.9], [6.9, 1.7, -0.5], [8.3, 1.7, -1.2], [7.4, 2.4, -0.8],
    [8.0, 1.5, -0.3], [7.0, 2.1, -1.3], [8.2, 2.2, -0.7], [7.8, 1.4, -1.5],
  ], 0.9);

  const { ballG, ballMesh, threadG, nestThreadG } = buildThread(g);

  const cat = buildCat();
  g.add(cat.root);
  const dog = buildDog();
  g.add(dog.root);
  dog.root.scale.setScalar(1.12);
  const hen = buildHen();
  g.add(hen.root);
  const chick1 = buildChick();
  chick1.position.set(7.35, 0.9, -0.7);
  g.add(chick1);
  const chick2 = buildChick();
  chick2.position.set(7.9, 0.9, -0.75);
  g.add(chick2);

  return {
    cat: cat.root, ...cat.refs,
    dog: dog.root, ...dog.refs,
    hen: hen.root, ...hen.refs,
    chick1, chick2,
    ballG, ballMesh, threadG, nestThreadG, nestG, bushG,
    clouds, sparkles, sunMesh, flowers, butterfly1, butterfly2,
  };
}
