#!/bin/bash
# Kerja-berat: render EP1 Palung Mariana (Remotion 4, 1920x1080, 14.143 frame, audio menyatu)
set -x
cd mariana-ep1 || exit 1
export REMOTION_TMP=$PWD/remotion-tmp TEMP=$PWD/remotion-tmp TMP=$PWD/remotion-tmp
mkdir -p remotion-tmp out
node --version; npm --version
npm ci --no-audit --no-fund 2>&1 | tail -2
cat public/narasi-ep1.mp3.b64.* | base64 -d > public/narasi-ep1.mp3
ls -la public/
node render.mjs > render.log 2>&1
RC=$?
tail -30 render.log
mkdir -p ../hasil-run
cp render.log ../hasil-run/
if [ "$RC" -ne 0 ]; then echo "RENDER FAILED rc=$RC"; exit $RC; fi
ffprobe -v error -show_entries format=duration,size -of default=nw=1 out/mariana-ep1.mp4 || true
sha256sum out/mariana-ep1.mp4
split -b 20M -d -a 2 out/mariana-ep1.mp4 "../hasil-run/mariana-ep1-chunk-"
ls -la ../hasil-run/
echo RENDER_JOB_DONE
