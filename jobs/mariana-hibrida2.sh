#!/bin/bash
# Kerja-berat: render EP1 Palung Mariana HIBRIDA v2 (footage layar penuh + klip ekspedisi tambahan)
# Bangun ulang atas penolakan Icul atas hibrida v1 (29 Nov 2026): semua ketukan footage layar penuh.
set -x
cd mariana-ep1-hibrida2 || exit 1
export REMOTION_TMP=$PWD/remotion-tmp TEMP=$PWD/remotion-tmp TMP=$PWD/remotion-tmp
mkdir -p remotion-tmp out public/footage dl
node --version; npm --version
# ffmpeg TIDAK ada di runner ubuntu-latest — pasang dulu, lalu verifikasi keras.
if ! command -v ffmpeg >/dev/null 2>&1; then
  echo "ffmpeg tidak ditemukan — memasang via apt..."
  export DEBIAN_FRONTEND=noninteractive
  sudo apt-get update -qq && sudo apt-get install -y -qq ffmpeg
fi
command -v ffmpeg || { echo "FATAL: ffmpeg tetap tidak tersedia"; exit 1; }
command -v ffprobe || { echo "FATAL: ffprobe tetap tidak tersedia"; exit 1; }
ffmpeg -version 2>/dev/null | head -1
npm ci --no-audit --no-fund 2>&1 | tail -2
# narasi: rakit ulang dari chunk base64 milik proyek v1 (sudah ada di repo)
cp ../mariana-ep1/public/narasi-ep1.mp3.b64.* public/
cat public/narasi-ep1.mp3.b64.* | base64 -d > public/narasi-ep1.mp3
ls -la public/
# --- unduh footage dari sumber resmi (lisensi terverifikasi per klip, lihat footage/ATRIBUSI.md proyek) ---
B="https://archive.oceanexplorer.noaa.gov/okeanos/explorations"
curl -sL --retry 3 -o dl/jelly.mp4       "$B/ex1605/dailyupdates/media/video/0424-jelly/0424-jelly-1920x1080.mp4"
curl -sL --retry 3 -o dl/jelly2.mp4      "$B/ex1605/dailyupdates/media/video/0424-jelly-2/0424-jelly-2-640x360.mp4"
curl -sL --retry 3 -o dl/rov.mp4         "$B/ex1605/dailyupdates/media/video/0510-exploration/0510-exploration-640x360.mp4"
curl -sL --retry 3 -o dl/cuskeel.mp4     "$B/ex1605/logs/jul6/media/video/0629-cuskeel-640x360.mp4"
curl -sL --retry 3 -o dl/chimney.mp4     "$B/ex1605/dailyupdates/media/video/0427-extinct-chimney/0427-extinct-chimney-1920x1080.mp4"
curl -sL --retry 3 -o dl/basketstar.mp4  "$B/ex1605/dailyupdates/media/video/0502-basket-star-city/0502-basket-star-city-1920x1080.mp4"
curl -sL --retry 3 -o dl/eelpout.mp4     "$B/ex1605/dailyupdates/media/video/0707-fish/0707-fish-1920x1080.mp4"
curl -sL --retry 3 -o dl/holo.mp4        "$B/ex1605/dailyupdates/media/video/0425-holo/0425-holo-1920x1080.mp4"
curl -sL --retry 3 -o dl/lavas.mp4       "$B/ex1605/dailyupdates/media/video/0429-glassy-lavas/0429_glassy_lavas_1920x1080.mp4"
curl -sL --retry 3 -o dl/debris.mp4      "$B/ex1605/logs/apr22/media/video/debris-640x360.mp4"
curl -sL --retry 3 -o dl/snailfish.mp4   "$B/ex1402/dailyupdates/media/video/ex1402-snailfish-640x360.mp4"
curl -sL --retry 3 -o dl/coralgarden.mp4 "$B/ex1605/dailyupdates/media/video/0702-coralgarden/0702-coralgarden-640x360.mp4"
curl -sL --retry 3 -o dl/ghostfish.mp4   "$B/ex1605/dailyupdates/media/video/0701-fish/0701-fish-640x360.mp4"
curl -sL --retry 3 -o dl/amphipod.ogv    "https://upload.wikimedia.org/wikipedia/commons/6/61/The-Hadal-Amphipod-Hirondellea-gigas-Possessing-a-Unique-Cellulase-for-Digesting-Wooden-Debris-pone.0042727.s007.ogv"
ls -la dl/
# --- potong klip (perintah identik dengan yang divalidasi lokal) ---
X="-an -c:v libx264 -crf 20 -pix_fmt yuv420p -r 30"
ffmpeg -v error -ss 15.5 -i dl/jelly2.mp4      -t 5.78  -vf "scale=1920:1080:flags=lanczos,unsharp=5:5:0.4" $X public/footage/f-judul.mp4 -y
ffmpeg -v error -ss 6.0  -i dl/rov.mp4         -t 7.22  -vf "scale=1920:1080:flags=lanczos,unsharp=5:5:0.4" $X public/footage/f-luncur.mp4 -y
ffmpeg -v error -ss 10   -i dl/jelly.mp4       -t 4.5   -vf "scale=1920:1080" $X public/footage/f-turun.mp4 -y
ffmpeg -v error -ss 19.6 -i dl/jelly.mp4       -t 11.6  -vf "scale=1920:1080" $X public/footage/f-turun2.mp4 -y
ffmpeg -v error -ss 9    -i dl/cuskeel.mp4     -t 18.8  -vf "scale=1920:1080:flags=lanczos,unsharp=5:5:0.4" $X public/footage/f-cuskeel.mp4 -y
ffmpeg -v error -ss 13   -i dl/chimney.mp4     -t 20.74 -vf "scale=1920:1080:flags=lanczos,unsharp=5:5:0.4" $X public/footage/f-cerobong.mp4 -y
ffmpeg -v error -ss 49.5 -i dl/basketstar.mp4  -t 6.88  -vf "eq=gamma=1.18,scale=1920:1080:flags=lanczos,unsharp=5:5:0.4" $X public/footage/f-komunitas.mp4 -y
ffmpeg -v error -ss 9    -i dl/eelpout.mp4     -t 18.96 -vf "scale=1920:1080" $X public/footage/f-mikroba.mp4 -y
ffmpeg -v error -ss 3    -i dl/holo.mp4        -t 13.05 -vf "scale=1920:1080:flags=lanczos" $X public/footage/f-teripang.mp4 -y
ffmpeg -v error -ss 22   -i dl/amphipod.ogv    -t 22.6  -vf "scale=1920:1080:flags=lanczos,hqdn3d=3:3:4:4,unsharp=5:5:0.7" $X public/footage/f-amfipoda.mp4 -y
ffmpeg -v error -ss 4.8 -t 8.0 -i dl/snailfish.mp4 -vf "setpts=PTS/0.5714,fps=30,scale=1920:1080:flags=lanczos,eq=gamma=1.08,unsharp=5:5:0.5" -an -c:v libx264 -crf 20 -pix_fmt yuv420p public/footage/f-ikan.mp4 -y
ffmpeg -v error -ss 1.5 -t 40 -i dl/lavas.mp4 -vf "setpts=PTS/0.8643,fps=30,scale=1920:1080" -an -c:v libx264 -crf 20 -pix_fmt yuv420p public/footage/f-batu.mp4 -y
ffmpeg -v error -i dl/debris.mp4 -filter_complex "[0:v]trim=3.8:8.0,setpts=PTS-STARTPTS[a];[0:v]trim=16:24.5,setpts=PTS-STARTPTS[b];[0:v]trim=36:43.0,setpts=PTS-STARTPTS[c];[0:v]trim=28:35.5,setpts=PTS-STARTPTS[d];[0:v]trim=55:59.4,setpts=PTS-STARTPTS[e];[a][b][c][d][e]concat=n=5:v=1:a=0,fps=30,scale=1920:1080:flags=lanczos,unsharp=5:5:0.5,eq=gamma=1.3:brightness=0.03:contrast=1.06:saturation=1.12[v]" -map "[v]" -t 31.58 -an -c:v libx264 -crf 20 -pix_fmt yuv420p public/footage/f-sampah.mp4 -y
ffmpeg -v error -ss 12   -i dl/coralgarden.mp4 -t 26.56 -vf "scale=1920:1080:flags=lanczos,unsharp=5:5:0.4" $X public/footage/f-taman.mp4 -y
ffmpeg -v error -ss 22   -i dl/ghostfish.mp4   -t 13.79 -vf "scale=1920:1080" $X public/footage/f-hantu.mp4 -y
for f in public/footage/*.mp4; do echo "$f dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f") size=$(stat -c%s "$f")"; done
# gagal-cepat: jangan buang waktu render bila ada footage yang gagal dipotong
for f in f-judul f-luncur f-turun f-turun2 f-cuskeel f-cerobong f-komunitas f-mikroba f-teripang f-amfipoda f-ikan f-batu f-sampah f-taman f-hantu; do
  [ -s "public/footage/$f.mp4" ] || { echo "FATAL: public/footage/$f.mp4 hilang/kosong"; exit 1; }
done
echo "FOOTAGE_OK 15/15"
# --- render ---
node render.mjs > render.log 2>&1
RC=$?
tail -30 render.log
mkdir -p ../hasil-run
cp render.log ../hasil-run/
if [ "$RC" -ne 0 ]; then echo "RENDER FAILED rc=$RC"; exit $RC; fi
ffprobe -v error -show_entries format=duration,size -of default=nw=1 out/mariana-ep1-hibrida2.mp4 || true
# --- loudnorm dua lintasan (terukur) ke -14 LUFS / TP <= -1,0 ---
ffmpeg -hide_banner -i out/mariana-ep1-hibrida2.mp4 -af loudnorm=I=-14:TP=-1.0:LRA=11:print_format=json -f null - 2> ln1.txt
python3 - <<'EOF'
import json, re
txt = open('ln1.txt').read()
m = re.search(r'\{\s*"input_i".*\}', txt, re.S)
d = json.loads(m.group(0))
args = (f"loudnorm=I=-14:TP=-1.0:LRA=11:"
        f"measured_I={d['input_i']}:measured_TP={d['input_tp']}:"
        f"measured_LRA={d['input_lra']}:measured_thresh={d['input_thresh']}:"
        f"offset={d['target_offset']}:linear=true")
open('ln-args.txt','w').write(args)
print("MEASURED", d['input_i'], d['input_tp'], "->", args)
EOF
ffmpeg -v error -y -i out/mariana-ep1-hibrida2.mp4 -c:v copy -af "$(cat ln-args.txt)" -c:a aac -b:a 192k out/final.mp4
echo "--- VERIFIKASI LOUDNESS FINAL ---"
ffmpeg -hide_banner -i out/final.mp4 -af loudnorm=I=-14:TP=-1.0:LRA=11:print_format=json -f null - 2>&1 | tail -14
ffprobe -v error -show_entries format=duration,size -of default=nw=1 out/final.mp4 || true
sha256sum out/final.mp4
split -b 20M -d -a 2 out/final.mp4 "../hasil-run/mariana-ep1-hibrida2-chunk-"
ls -la ../hasil-run/
echo RENDER_JOB_DONE
