#!/bin/bash
# Kerja-berat job: render Pilot "Cara Kerja Tubuh Hewan — Lidah Bunglon"
# Panggung Satwa, model 3D halus, 1920x1080 @30fps. Folder proyek di repo: ps3d.
# Video-only (audio di-mux lokal). Tanpa token skip-ci di pesan commit job ini.
set -x
cd ps3d || exit 1
export REMOTION_TMP=$PWD/remotion-tmp TEMP=$PWD/remotion-tmp TMP=$PWD/remotion-tmp
mkdir -p remotion-tmp out public
node --version; npm --version
npm ci --no-audit --no-fund 2>&1 | tail -2 || npm install --no-audit --no-fund 2>&1 | tail -2
export CONCURRENCY=2
node render_bunglon.mjs > render_bunglon.log 2>&1
RC=$?
tail -40 render_bunglon.log
mkdir -p ../hasil-run
cp render_bunglon.log ../hasil-run/
if [ "$RC" -ne 0 ]; then echo "RENDER FAILED rc=$RC"; exit $RC; fi
f=out/bunglon-lidah.mp4
ffprobe -v error -show_entries format=duration,size -of default=nw=1 "$f" || true
sha256sum "$f"
split -b 20M -d -a 2 "$f" "../hasil-run/bunglon-lidah-chunk-"
ls -la ../hasil-run/
echo RENDER_JOB_DONE
