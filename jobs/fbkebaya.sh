#!/bin/bash
# Kerja-berat job: render Contoh FB Cerita Sekali Putus (KebayaIbu)
# three.js + Remotion, 1080x1920 @30fps. Folder proyek di repo: fbkebaya.
# Video-only (audio di-mux lokal).
set -x
cd fbkebaya || exit 1
export REMOTION_TMP=$PWD/remotion-tmp TEMP=$PWD/remotion-tmp TMP=$PWD/remotion-tmp
mkdir -p remotion-tmp out public
node --version; npm --version
npm ci --no-audit --no-fund 2>&1 | tail -2 || npm install --no-audit --no-fund 2>&1 | tail -2
export CONCURRENCY=2
node render.mjs > render.log 2>&1
RC=$?
tail -40 render.log
mkdir -p ../hasil-run
cp render.log ../hasil-run/fbkebaya-render.log
if [ "$RC" -ne 0 ]; then echo "RENDER FAILED rc=$RC"; exit $RC; fi
f=out/kebaya-ibu.mp4
ffprobe -v error -show_entries format=duration,size -of default=nw=1 "$f" || true
sha256sum "$f"
split -b 20M -d -a 2 "$f" "../hasil-run/kebaya-ibu-chunk-"
ls -la ../hasil-run/
echo RENDER_JOB_DONE
