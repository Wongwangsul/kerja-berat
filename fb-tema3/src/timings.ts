// Durasi segmen narasi (frame @30fps) — diganti generator sesudah TTS selesai.
export const SEG_FRAMES: number[] = [242, 240, 254, 331, 340];
export const NASKAH: string[] = [
  'Setiap sore, Pak Darman menyisihkan satu mangkuk bakso. Bukan untuk dijual. Dan bukan untuk dirinya sendiri.',
  'Tiga puluh tahun ia mendorong gerobak itu, keliling kampung. Hujan atau panas, ia tak pernah absen satu sore pun.',
  'Mangkuk itu selalu berhenti di sebuah rumah kecil di ujung gang. Rumah Mak Icih, janda tua yang hidup sebatang kara.',
  'Dulu, saat Darman jatuh miskin dan tak punya apa-apa, Mak Icih-lah yang diam-diam memberinya makan. Setiap hari. Tanpa pernah mengungkitnya.',
  'Tapi sore ini, gerobak itu berhenti di tengah jalan. Pak Darman memegangi dadanya. Dan mangkuk terakhir itu... masih utuh di tangannya.',
];
// Ekor adegan sesudah narasi segmennya selesai (frame)
export const TAILS: number[] = [15, 9, 30, 12, 84];
export function sceneStarts(): { starts: number[]; durs: number[]; total: number } {
  const durs = SEG_FRAMES.map((d, i) => d + TAILS[i]);
  const starts: number[] = [];
  let acc = 0;
  for (const d of durs) { starts.push(acc); acc += d; }
  return { starts, durs, total: acc };
}
