#!/bin/bash
# Kerja-berat: render video bisu Contoh FB Tema 3 "Mangkuk Terakhir" (Remotion, 1557 frame, 1080x1920)
set -x
cd fb-tema3 || exit 1
export REMOTION_TMP=$PWD/remotion-tmp TEMP=$PWD/remotion-tmp TMP=$PWD/remotion-tmp
mkdir -p remotion-tmp
node --version; npm --version
npm install --no-audit --no-fund 2>&1 | tail -2
node render.mjs out.mp4 || exit 1
ls -la out.mp4
mkdir -p ../hasil-run
sha256sum out.mp4 | awk '{print $1}' > ../hasil-run/video-bisu.sha256
split -b 6m out.mp4 ../hasil-run/video-bisu.mp4.
ls -la ../hasil-run/
