// Data adegan EP1 Palung Mariana — satu-satunya sumber waktu adegan.
// Waktu (detik) mengikuti transkrip.json (word timestamps narasi final).
// Semua angka di layar mengikuti angka NARASI.

export interface SceneDef {
  id: number;
  key: string;
  start: number; // detik
  end: number; // detik
  bgTop: string;
  bgBottom: string;
  snow: number; // intensitas salju laut 0..1
}

export const FPS = 30;
export const TOTAL_SECONDS = 471.44;
export const TOTAL_FRAMES = 14143;

export const SCENES: SceneDef[] = [
  { id: 1,  key: "pembuka",      start: 0.0,   end: 8.04,   bgTop: "#0b3d66", bgBottom: "#061a30", snow: 0.35 },
  { id: 2,  key: "everest",      start: 8.04,  end: 15.76,  bgTop: "#0a3560", bgBottom: "#04101f", snow: 0.35 },
  { id: 3,  key: "tiga-fakta",   start: 15.76, end: 27.54,  bgTop: "#07263f", bgBottom: "#020a16", snow: 0.3 },
  { id: 4,  key: "salah-besar",  start: 27.54, end: 37.22,  bgTop: "#061c33", bgBottom: "#01060f", snow: 0.3 },
  { id: 5,  key: "judul",        start: 37.22, end: 43.0,   bgTop: "#082a4a", bgBottom: "#020a16", snow: 0.45 },
  { id: 6,  key: "peta",         start: 43.0,  end: 62.18,  bgTop: "#0a3560", bgBottom: "#05182e", snow: 0.25 },
  { id: 7,  key: "subduksi",     start: 62.18, end: 78.7,   bgTop: "#082a4a", bgBottom: "#030d1a", snow: 0.3 },
  { id: 8,  key: "challenger",   start: 78.7,  end: 98.6,   bgTop: "#07263f", bgBottom: "#020814", snow: 0.35 },
  { id: 9,  key: "lima-wilayah", start: 98.6,  end: 114.58, bgTop: "#061e36", bgBottom: "#01050d", snow: 0.35 },
  { id: 10, key: "turun",        start: 114.58, end: 137.84, bgTop: "#0a3560", bgBottom: "#000000", snow: 0.4 },
  { id: 11, key: "zona-hadal",   start: 137.84, end: 156.64, bgTop: "#010409", bgBottom: "#000000", snow: 0.35 },
  { id: 12, key: "tekanan",      start: 156.64, end: 177.38, bgTop: "#02060f", bgBottom: "#000000", snow: 0.3 },
  { id: 13, key: "trieste",      start: 177.38, end: 206.19, bgTop: "#0a2c4c", bgBottom: "#01050d", snow: 0.3 },
  { id: 14, key: "era-baru",     start: 206.19, end: 225.91, bgTop: "#082a4a", bgBottom: "#020a16", snow: 0.3 },
  { id: 15, key: "mikroba",      start: 225.91, end: 244.87, bgTop: "#04101f", bgBottom: "#000000", snow: 0.4 },
  { id: 16, key: "corong",       start: 244.87, end: 270.45, bgTop: "#07263f", bgBottom: "#01050d", snow: 0.55 },
  { id: 17, key: "amfipoda",     start: 270.45, end: 293.05, bgTop: "#05182e", bgBottom: "#000000", snow: 0.4 },
  { id: 18, key: "enzim-kayu",   start: 293.05, end: 308.39, bgTop: "#05182e", bgBottom: "#000000", snow: 0.4 },
  { id: 19, key: "ikan-keong",   start: 308.39, end: 353.23, bgTop: "#04101f", bgBottom: "#000000", snow: 0.4 },
  { id: 20, key: "dari-batu",    start: 353.23, end: 399.51, bgTop: "#030b18", bgBottom: "#000000", snow: 0.4 },
  { id: 21, key: "sampah",       start: 399.51, end: 431.09, bgTop: "#071426", bgBottom: "#000000", snow: 0.35 },
  { id: 22, key: "rangkuman",    start: 431.09, end: 457.65, bgTop: "#082a4a", bgBottom: "#01050d", snow: 0.4 },
  { id: 23, key: "penutup",      start: 457.65, end: 471.44, bgTop: "#02060f", bgBottom: "#000000", snow: 0.5 },
];
