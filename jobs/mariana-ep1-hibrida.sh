#!/bin/bash
# Kerja-berat: render EP1 Palung Mariana VERSI HIBRIDA (animasi Remotion + footage asli NOAA/Kobayashi)
set -x
cd mariana-ep1-hibrida || exit 1
export REMOTION_TMP=$PWD/remotion-tmp TEMP=$PWD/remotion-tmp TMP=$PWD/remotion-tmp
mkdir -p remotion-tmp out public/footage dl
node --version; npm --version
# ffmpeg TIDAK ada di runner ubuntu-latest (gagal 29 Nov 15.34: semua trim footage gagal,
# render jalan 22% lalu mati 404 f-turun.mp4) — pasang dulu, lalu verifikasi keras.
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
# --- unduh footage dari sumber resmi (lisensi terverifikasi, lihat ATRIBUSI.md proyek) ---
B="https://archive.oceanexplorer.noaa.gov/okeanos/explorations"
curl -sL --retry 3 -o dl/jelly.mp4     "$B/ex1605/dailyupdates/media/video/0424-jelly/0424-jelly-1920x1080.mp4"
curl -sL --retry 3 -o dl/eelpout.mp4   "$B/ex1605/dailyupdates/media/video/0707-fish/0707-fish-1920x1080.mp4"
curl -sL --retry 3 -o dl/lavas.mp4     "$B/ex1605/dailyupdates/media/video/0429-glassy-lavas/0429_glassy_lavas_1920x1080.mp4"
curl -sL --retry 3 -o dl/debris.mp4    "$B/ex1605/logs/apr22/media/video/debris-640x360.mp4"
curl -sL --retry 3 -o dl/snailfish.mp4 "$B/ex1402/dailyupdates/media/video/ex1402-snailfish-640x360.mp4"
curl -sL --retry 3 -o dl/amphipod.ogv  "https://upload.wikimedia.org/wikipedia/commons/6/61/The-Hadal-Amphipod-Hirondellea-gigas-Possessing-a-Unique-Cellulase-for-Digesting-Wooden-Debris-pone.0042727.s007.ogv"
ls -la dl/
# --- potong klip (perintah identik dengan yang divalidasi lokal) ---
X="-an -c:v libx264 -crf 20 -pix_fmt yuv420p -r 30"
ffmpeg -v error -ss 7  -i dl/jelly.mp4     -t 23.26 -vf "scale=1920:1080" $X public/footage/f-turun.mp4 -y
ffmpeg -v error -ss 9  -i dl/eelpout.mp4   -t 18.96 -vf "scale=1920:1080" $X public/footage/f-mikroba.mp4 -y
ffmpeg -v error -ss 22 -i dl/amphipod.ogv  -t 22.6  -vf "scale=960:720,unsharp=5:5:0.6" $X public/footage/f-amfipoda.mp4 -y
ffmpeg -v error -ss 1  -i dl/snailfish.mp4 -t 14    $X public/footage/f-ikan.mp4 -y
ffmpeg -v error -ss 1.5 -t 40 -i dl/lavas.mp4 -vf "setpts=PTS/0.8643,fps=30,scale=1920:1080" -an -c:v libx264 -crf 20 -pix_fmt yuv420p public/footage/f-batu.mp4 -y
ffmpeg -v error -i dl/debris.mp4 -filter_complex "[0:v]trim=3.8:8.0,setpts=PTS-STARTPTS[a];[0:v]trim=16:24.5,setpts=PTS-STARTPTS[b];[0:v]trim=36:43.0,setpts=PTS-STARTPTS[c];[0:v]trim=28:35.5,setpts=PTS-STARTPTS[d];[0:v]trim=55:59.4,setpts=PTS-STARTPTS[e];[a][b][c][d][e]concat=n=5:v=1:a=0,fps=30,scale=1920:1080:flags=lanczos,unsharp=5:5:0.5[v]" -map "[v]" -t 31.58 -an -c:v libx264 -crf 20 -pix_fmt yuv420p public/footage/f-sampah.mp4 -y
for f in public/footage/*.mp4; do echo "$f dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f") size=$(stat -c%s "$f")"; done
# gagal-cepat: jangan buang 12 menit render bila ada footage yang gagal dipotong
for f in f-turun f-mikroba f-amfipoda f-ikan f-batu f-sampah; do
  [ -s "public/footage/$f.mp4" ] || { echo "FATAL: public/footage/$f.mp4 hilang/kosong"; exit 1; }
done
echo "FOOTAGE_OK 6/6"
# --- render ---
node render.mjs > render.log 2>&1
RC=$?
tail -30 render.log
mkdir -p ../hasil-run
cp render.log ../hasil-run/
if [ "$RC" -ne 0 ]; then echo "RENDER FAILED rc=$RC"; exit $RC; fi
ffprobe -v error -show_entries format=duration,size -of default=nw=1 out/mariana-ep1-hibrida.mp4 || true
# --- loudnorm dua lintasan (terukur) ke -14 LUFS / TP <= -1,0 ---
ffmpeg -hide_banner -i out/mariana-ep1-hibrida.mp4 -af loudnorm=I=-14:TP=-1.0:LRA=11:print_format=json -f null - 2> ln1.txt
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
ffmpeg -v error -y -i out/mariana-ep1-hibrida.mp4 -c:v copy -af "$(cat ln-args.txt)" -c:a aac -b:a 192k out/final.mp4
echo "--- VERIFIKASI LOUDNESS FINAL ---"
ffmpeg -hide_banner -i out/final.mp4 -af loudnorm=I=-14:TP=-1.0:LRA=11:print_format=json -f null - 2>&1 | tail -14
ffprobe -v error -show_entries format=duration,size -of default=nw=1 out/final.mp4 || true
sha256sum out/final.mp4
split -b 20M -d -a 2 out/final.mp4 "../hasil-run/mariana-ep1-hibrida-chunk-"
ls -la ../hasil-run/
echo RENDER_JOB_DONE
